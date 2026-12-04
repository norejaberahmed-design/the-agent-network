import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { apiError } from "@/lib/api-response";
import { isTrustedMutationRequest } from "@/lib/request-security";
import { prisma } from "@/lib/prisma";
import { twinMessageSchema } from "@/modules/twin/contract";
import { generateTwinReply } from "@/modules/twin/response";

export const runtime = "nodejs";

export async function POST(request: Request, { params }: { params: Promise<{ conversationId: string }> }) {
  if (!isTrustedMutationRequest(request)) return apiError("INVALID_ORIGIN", 403);
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return apiError("UNAUTHENTICATED", 401);

  let body: unknown;
  try { body = await request.json(); } catch { return apiError("INVALID_JSON", 400); }
  const parsed = twinMessageSchema.safeParse(body);
  if (!parsed.success) return apiError("VALIDATION_FAILED", 422, parsed.error.flatten());

  const { conversationId } = await params;
  const conversation = await prisma.twinConversation.findFirst({
    where: { id: conversationId, ownerId: session.user.id },
    include: { twin: true },
  });
  if (!conversation) return apiError("NOT_FOUND", 404);

  const userMessage = await prisma.twinMessage.create({
    data: { conversationId, role: "USER", content: parsed.data.content },
    select: { id: true, role: true, content: true, createdAt: true },
  });

  const [history, memories] = await Promise.all([
    prisma.twinMessage.findMany({
      where: { conversationId },
      select: { role: true, content: true },
      orderBy: { createdAt: "asc" },
      take: 32,
    }),
    conversation.twin.shareContextWithModel
      ? prisma.twinMemory.findMany({
          where: {
            twinId: conversation.twinId,
            ownerId: session.user.id,
            status: "ACTIVE",
            classification: { in: ["CONTEXTUAL", "PRIVATE"] },
          },
          select: { title: true, content: true, category: true },
          orderBy: { updatedAt: "desc" },
          take: 40,
        })
      : Promise.resolve([]),
  ]);

  const generated = await generateTwinReply({
    twin: conversation.twin as unknown as Parameters<typeof generateTwinReply>[0]["twin"],
    memories,
    messages: history.map((message) => ({ role: message.role === "USER" ? "USER" as const : "TWIN" as const, content: message.content })),
  });
  const twinMessage = await prisma.twinMessage.create({
    data: { conversationId, role: "TWIN", content: generated.content },
    select: { id: true, role: true, content: true, createdAt: true },
  });

  await prisma.twinConversation.update({
    where: { id: conversationId },
    data: {
      title: conversation.title === "محادثة جديدة"
        ? parsed.data.content.slice(0, 48)
        : conversation.title,
    },
  });

  return Response.json({
    data: { userMessage, twinMessage, mode: generated.mode },
  }, { status: 201, headers: { "Cache-Control": "no-store" } });
}
