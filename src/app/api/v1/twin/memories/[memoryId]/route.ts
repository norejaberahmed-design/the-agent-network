import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { apiError } from "@/lib/api-response";
import { isTrustedMutationRequest } from "@/lib/request-security";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function PATCH(request: Request, { params }: { params: Promise<{ memoryId: string }> }) {
  if (!isTrustedMutationRequest(request)) return apiError("INVALID_ORIGIN", 403);
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return apiError("UNAUTHENTICATED", 401);
  let body: unknown;
  try { body = await request.json(); } catch { return apiError("INVALID_JSON", 400); }
  if (!body || typeof body !== "object" || !("status" in body) || !["ACTIVE", "ARCHIVED", "DELETED"].includes(String(body.status))) {
    return apiError("VALIDATION_FAILED", 422);
  }
  const { memoryId } = await params;
  const current = await prisma.twinMemory.findFirst({ where: { id: memoryId, ownerId: session.user.id }, select: { id: true, classification: true, category: true } });
  if (!current) return apiError("NOT_FOUND", 404);
  const status = body.status as "ACTIVE" | "ARCHIVED" | "DELETED";
  await prisma.$transaction(async (tx) => {
    await tx.twinMemory.update({
      where: { id: memoryId },
      data: status === "DELETED"
        ? { status, title: "محذوفة", content: "" }
        : { status },
    });
    await tx.auditEvent.create({
      data: { actorUserId: session.user.id, ownerType: "USER", ownerId: session.user.id, action: status === "DELETED" ? "twin.memory.deleted" : status === "ARCHIVED" ? "twin.memory.archived" : "twin.memory.restored", targetType: "TwinMemory", targetId: memoryId, outcome: "COMPLETED", correlationId: randomUUID(), metadata: { classification: current.classification, category: current.category } },
    });
  });
  return Response.json({ data: { id: memoryId, status } }, { headers: { "Cache-Control": "no-store" } });
}
