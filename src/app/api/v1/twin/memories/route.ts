import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { apiError } from "@/lib/api-response";
import { isTrustedMutationRequest } from "@/lib/request-security";
import { prisma } from "@/lib/prisma";
import { twinMemorySchema } from "@/modules/twin/contract";

export const runtime = "nodejs";

export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return apiError("UNAUTHENTICATED", 401);
  const twin = await prisma.digitalTwin.findUnique({ where: { ownerId: session.user.id }, select: { id: true } });
  if (!twin) return apiError("NOT_FOUND", 404);

  const memories = await prisma.twinMemory.findMany({
    where: { ownerId: session.user.id, twinId: twin.id, status: { in: ["ACTIVE", "ARCHIVED"] } },
    select: { id: true, title: true, content: true, category: true, classification: true, confidence: true, status: true, createdAt: true, updatedAt: true },
    orderBy: { updatedAt: "desc" },
  });
  return Response.json({ data: memories }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  if (!isTrustedMutationRequest(request)) return apiError("INVALID_ORIGIN", 403);
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return apiError("UNAUTHENTICATED", 401);

  let body: unknown;
  try { body = await request.json(); } catch { return apiError("INVALID_JSON", 400); }
  const parsed = twinMemorySchema.safeParse(body);
  if (!parsed.success) return apiError("VALIDATION_FAILED", 422, parsed.error.flatten());

  const twin = await prisma.digitalTwin.findUnique({ where: { ownerId: session.user.id }, select: { id: true } });
  if (!twin) return apiError("NOT_FOUND", 404);

  const memory = await prisma.$transaction(async (tx) => {
    const created = await tx.twinMemory.create({
      data: { ...parsed.data, ownerId: session.user.id, twinId: twin.id, source: "owner" },
      select: { id: true, title: true, content: true, category: true, classification: true, confidence: true, status: true, createdAt: true },
    });
    await tx.auditEvent.create({
      data: { actorUserId: session.user.id, ownerType: "USER", ownerId: session.user.id, action: "twin.memory.created", targetType: "TwinMemory", targetId: created.id, outcome: "COMPLETED", correlationId: randomUUID(), metadata: { classification: created.classification, category: created.category } },
    });
    return created;
  });
  return Response.json({ data: memory }, { status: 201, headers: { "Cache-Control": "no-store" } });
}
