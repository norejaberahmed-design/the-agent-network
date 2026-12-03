import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { apiError } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Export the authenticated owner's active and archived personal memories.
 * Deleted records and other users' records are never included.
 */
export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return apiError("UNAUTHENTICATED", 401);

  const memories = await prisma.personalMemory.findMany({
    where: {
      userId: session.user.id,
      status: { in: ["ACTIVE", "ARCHIVED"] },
    },
    select: {
      id: true,
      kind: true,
      content: true,
      sourceType: true,
      sourceReference: true,
      confidence: true,
      classification: true,
      purpose: true,
      taskContextRunId: true,
      status: true,
      confirmedAt: true,
      lastObservedAt: true,
      expiresAt: true,
      version: true,
      createdAt: true,
      updatedAt: true,
    },
    orderBy: [{ kind: "asc" }, { updatedAt: "desc" }],
  });

  const correlationId = randomUUID();
  await prisma.auditEvent.create({
    data: {
      actorUserId: session.user.id,
      action: "personal_memory.exported",
      targetType: "PersonalMemoryExport",
      targetId: session.user.id,
      outcome: "COMPLETED",
      correlationId,
      metadata: { recordCount: memories.length, format: "json", schemaVersion: 1 },
    },
  });

  const payload = {
    format: "the-agent-network.personal-memory",
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    memories,
  };

  return new Response(JSON.stringify(payload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": 'attachment; filename="the-agent-network-memory-export.json"',
      "Cache-Control": "no-store",
      "X-Correlation-Id": correlationId,
    },
  });
}
