import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { TwinNav } from "@/app/dashboard/twin-nav";
import { ProfileEditor } from "@/app/dashboard/twin/profile-editor";

export const dynamic = "force-dynamic";

const toStringArray = (value: unknown): string[] => Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];

export default async function TwinProfilePage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");
  const twin = await prisma.digitalTwin.findUnique({ where: { ownerId: session.user.id } });
  if (!twin) redirect("/dashboard");
  const versions = await prisma.twinPersonaVersion.findMany({
    where: { twinId: twin.id },
    select: { id: true, version: true, createdAt: true },
    orderBy: { version: "desc" },
    take: 8,
  });
  return (
    <main className="workspace-shell">
      <header className="workspace-topbar"><Link className="brand" href="/dashboard"><span className="brand-mark">T</span>التوأم الرقمي</Link><span className="muted">{session.user.name || session.user.email}</span></header>
      <TwinNav />
      <section className="page-heading"><div className="eyebrow">الهوية والسلوك</div><h1>من هو توأمك الرقمي؟</h1><p>حدد طريقة حديثه وما يعرفه عن أسلوبك وأهدافك. هذه الإعدادات قابلة للتعديل في أي وقت.</p></section>
      <ProfileEditor initial={{ displayName: twin.displayName, biography: twin.biography, avatarUrl: twin.avatarUrl, shareContextWithModel: twin.shareContextWithModel, language: twin.language, tone: twin.tone, formality: twin.formality, communicationStyle: twin.communicationStyle, decisionStyle: twin.decisionStyle, interests: toStringArray(twin.interests), goals: toStringArray(twin.goals), boundaries: toStringArray(twin.boundaries) }} />
      <section className="version-history">
        <div className="eyebrow">سجل الشخصية</div>
        <h2>إصدارات إعداداتك</h2>
        <p className="muted">يُحفظ إصدار جديد عند إنشاء الشخصية أو تعديلها، لتتبع تطورها.</p>
        <div className="version-list">{versions.map((version) => <div className="version-row" key={version.id}><strong>الإصدار {version.version}</strong><span>{version.createdAt.toLocaleString("ar-SA")}</span></div>)}</div>
      </section>
    </main>
  );
}
