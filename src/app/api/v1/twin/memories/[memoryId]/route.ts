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
  const result = await prisma.twinMemory.updateMany({
    where: { id: memoryId, ownerId: session.user.id },
    data: { status: body.status as "ACTIVE" | "ARCHIVED" | "DELETED" },
  });
  if (result.count !== 1) return apiError("NOT_FOUND", 404);
  return Response.json({ data: { id: memoryId, status: body.status } }, { headers: { "Cache-Control": "no-store" } });
}
