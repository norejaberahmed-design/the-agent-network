import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { apiError } from "@/lib/api-response";
import { isTrustedMutationRequest } from "@/lib/request-security";
import { prisma } from "@/lib/prisma";
import { twinProfileSchema } from "@/modules/twin/contract";

export const runtime = "nodejs";

async function currentUser() {
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user ?? null;
}

const profileSelect = {
  id: true,
  displayName: true,
  biography: true,
  language: true,
  tone: true,
  formality: true,
  communicationStyle: true,
  decisionStyle: true,
  interests: true,
  goals: true,
  boundaries: true,
  avatarUrl: true,
  createdAt: true,
  updatedAt: true,
};

export async function GET() {
  const user = await currentUser();
  if (!user) return apiError("UNAUTHENTICATED", 401);
  const twin = await prisma.digitalTwin.findUnique({
    where: { ownerId: user.id },
    select: profileSelect,
  });
  return Response.json({ data: twin }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  if (!isTrustedMutationRequest(request)) return apiError("INVALID_ORIGIN", 403);
  const user = await currentUser();
  if (!user) return apiError("UNAUTHENTICATED", 401);

  let body: unknown;
  try { body = await request.json(); } catch { return apiError("INVALID_JSON", 400); }
  const parsed = twinProfileSchema.safeParse(body);
  if (!parsed.success) return apiError("VALIDATION_FAILED", 422, parsed.error.flatten());

  const existing = await prisma.digitalTwin.findUnique({ where: { ownerId: user.id }, select: { id: true } });
  if (existing) return apiError("CONFLICT", 409);

  const twin = await prisma.digitalTwin.create({
    data: { ownerId: user.id, ...parsed.data },
    select: profileSelect,
  });
  return Response.json({ data: twin }, { status: 201, headers: { "Cache-Control": "no-store" } });
}

export async function PATCH(request: Request) {
  if (!isTrustedMutationRequest(request)) return apiError("INVALID_ORIGIN", 403);
  const user = await currentUser();
  if (!user) return apiError("UNAUTHENTICATED", 401);

  let body: unknown;
  try { body = await request.json(); } catch { return apiError("INVALID_JSON", 400); }
  const parsed = twinProfileSchema.safeParse(body);
  if (!parsed.success) return apiError("VALIDATION_FAILED", 422, parsed.error.flatten());

  const updated = await prisma.digitalTwin.updateMany({
    where: { ownerId: user.id },
    data: parsed.data,
  });
  if (updated.count !== 1) return apiError("NOT_FOUND", 404);

  const twin = await prisma.digitalTwin.findUnique({
    where: { ownerId: user.id },
    select: profileSelect,
  });
  return Response.json({ data: twin }, { headers: { "Cache-Control": "no-store" } });
}
