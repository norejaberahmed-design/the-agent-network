import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { apiError } from "@/lib/api-response";
import { isTrustedMutationRequest } from "@/lib/request-security";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return apiError("UNAUTHENTICATED", 401);
  const twin = await prisma.digitalTwin.findUnique({ where: { ownerId: session.user.id }, select: { id: true } });
  if (!twin) return apiError("NOT_FOUND", 404);
  const conversations = await prisma.twinConversation.findMany({
    where: { ownerId: session.user.id, twinId: twin.id },
    select: {
      id: true, title: true, createdAt: true, updatedAt: true,
      messages: { select: { id: true, role: true, content: true, createdAt: true }, orderBy: { createdAt: "asc" }, take: 40 },
    },
    orderBy: { updatedAt: "desc" },
    take: 30,
  });
  return Response.json({ data: conversations }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  if (!isTrustedMutationRequest(request)) return apiError("INVALID_ORIGIN", 403);
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return apiError("UNAUTHENTICATED", 401);
  const twin = await prisma.digitalTwin.findUnique({ where: { ownerId: session.user.id }, select: { id: true } });
  if (!twin) return apiError("NOT_FOUND", 404);
  const conversation = await prisma.twinConversation.create({
    data: { twinId: twin.id, ownerId: session.user.id },
    select: { id: true, title: true, createdAt: true, updatedAt: true },
  });
  return Response.json({ data: conversation }, { status: 201, headers: { "Cache-Control": "no-store" } });
}
