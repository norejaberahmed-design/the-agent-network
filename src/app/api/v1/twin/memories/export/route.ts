import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { apiError } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return apiError("UNAUTHENTICATED", 401);
  const twin = await prisma.digitalTwin.findUnique({ where: { ownerId: session.user.id }, select: { id: true, displayName: true } });
  if (!twin) return apiError("NOT_FOUND", 404);
  const memories = await prisma.twinMemory.findMany({
    where: { twinId: twin.id, ownerId: session.user.id, status: { in: ["ACTIVE", "ARCHIVED"] } },
    select: { id: true, title: true, content: true, category: true, classification: true, confidence: true, status: true, source: true, createdAt: true, updatedAt: true },
    orderBy: { createdAt: "asc" },
  });
  await prisma.auditEvent.create({
    data: { actorUserId: session.user.id, ownerType: "USER", ownerId: session.user.id, action: "twin.memory.exported", targetType: "DigitalTwin", targetId: twin.id, outcome: "COMPLETED", correlationId: randomUUID(), metadata: { count: memories.length, format: "json" } },
  });
  const payload = {
    exportedAt: new Date().toISOString(),
    twin: { id: twin.id, displayName: twin.displayName },
    memories,
  };
  return new Response(JSON.stringify(payload, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": 'attachment; filename="digital-twin-memories.json"',
      "Cache-Control": "no-store",
    },
  });
}
