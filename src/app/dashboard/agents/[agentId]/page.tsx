import Link from "next/link";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getAgentAccess } from "@/modules/agents/access";
import { GrantManager } from "./grant-manager";
import { FieldPolicyManager } from "./field-policy-manager";

export const dynamic = "force-dynamic";

export default async function AgentDetailPage({
  params,
}: {
  params: Promise<{ agentId: string }>;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");

  const { agentId } = await params;
  const access = await getAgentAccess(agentId, session.user.id);
  if (!access) notFound();

  const fieldPolicies = await prisma.agentFieldPolicy.findMany({
    where: { agentId },
    select: {
      id: true,
      fieldKey: true,
      classification: true,
      publicVisible: true,
      allowedPurposes: true,
      allowedAudiences: true,
      retentionDays: true,
      policyVersion: true,
      updatedAt: true,
    },
    orderBy: { fieldKey: "asc" },
  });

  const grants = await prisma.permissionGrant.findMany({
    where: { agentId },
    select: {
      id: true,
      purpose: true,
      actionScope: true,
      targetScope: true,
      dataScope: true,
      expiresAt: true,
      maxUses: true,
      uses: true,
      version: true,
      status: true,
      createdAt: true,
      revokedAt: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="shell">
      <header className="topbar">
        <Link className="brand" href="/"><span className="brand-mark">A</span>The Agent Network</Link>
        <Link className="muted" href={access.ownerType === "USER" ? "/dashboard" : "/dashboard/organizations"}>العودة</Link>
      </header>
      <section className="hero" style={{ paddingTop: 28 }}>
        <div className="eyebrow">AGENT GOVERNANCE</div>
        <h1 style={{ fontSize: 36 }}>{access.agent.name}</h1>
        {access.canViewPrivate ? <p className="lead">{access.agent.purpose}</p> : <p className="lead">لديك صلاحية عرض معلومات الوكيل الأساسية فقط.</p>}
        <div className="actions">
          <span className="pill">{access.agent.status}</span>
          <span className="muted">{access.ownerType === "USER" ? "وكيل شخصي" : "وكيل مؤسسة"}</span>
          <span className="muted">الإصدار {access.agent.configurationVersion}</span>
        </div>
      </section>
      {access.canViewFieldPolicies ? (
        <FieldPolicyManager
          agentId={agentId}
          canManage={access.canManageFieldPolicies}
          initialPolicies={fieldPolicies.map((policy) => ({
            ...policy,
            classification: policy.classification as "PUBLIC" | "CONTEXTUAL" | "PRIVATE" | "HIGHLY_SENSITIVE",
            allowedPurposes: Array.isArray(policy.allowedPurposes) ? policy.allowedPurposes.filter((value): value is string => typeof value === "string") : [],
            allowedAudiences: Array.isArray(policy.allowedAudiences) ? policy.allowedAudiences.filter((value): value is string => typeof value === "string") : [],
            updatedAt: policy.updatedAt.toISOString(),
          }))}
        />
      ) : null}
      {access.canViewGrants ? (
        <GrantManager
          agentId={agentId}
          canManage={access.canManagePermissions}
          initialGrants={grants.map((grant) => ({
            ...grant,
            status: grant.status,
            actionScope: Array.isArray(grant.actionScope) ? grant.actionScope.filter((value): value is string => typeof value === "string") : [],
            targetScope: Array.isArray(grant.targetScope) ? grant.targetScope.filter((value): value is string => typeof value === "string") : [],
            dataScope: Array.isArray(grant.dataScope) ? grant.dataScope.filter((value): value is string => typeof value === "string") : [],
            expiresAt: grant.expiresAt.toISOString(),
            createdAt: grant.createdAt.toISOString(),
            revokedAt: grant.revokedAt?.toISOString() ?? null,
          }))}
        />
      ) : null}
    </main>
  );
}
