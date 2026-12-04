import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { TwinNav } from "@/app/dashboard/twin-nav";
import { TwinChatClient } from "@/app/dashboard/twin/chat-client";

export const dynamic = "force-dynamic";

export default async function TwinChatPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");
  const twin = await prisma.digitalTwin.findUnique({ where: { ownerId: session.user.id }, select: { id: true } });
  if (!twin) redirect("/dashboard");
  return (
    <main className="workspace-shell">
      <header className="workspace-topbar"><Link className="brand" href="/dashboard"><span className="brand-mark">T</span>التوأم الرقمي</Link><span className="muted">{session.user.name || session.user.email}</span></header>
      <TwinNav />
      <section className="page-heading compact-heading"><div className="eyebrow">حوار شخصي</div><h1>تحدث مع توأمك</h1><p>محادثة خاصة تستند إلى الشخصية والذكريات التي وافقت على حفظها.</p></section>
      <TwinChatClient />
    </main>
  );
}
