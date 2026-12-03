import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { TwinNav } from "@/app/dashboard/twin-nav";
import { MemoryManager } from "@/app/dashboard/twin/memory-manager";

export const dynamic = "force-dynamic";

export default async function TwinMemoriesPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");
  const twin = await prisma.digitalTwin.findUnique({ where: { ownerId: session.user.id }, select: { id: true } });
  if (!twin) redirect("/dashboard");
  const memories = await prisma.twinMemory.findMany({
    where: { twinId: twin.id, ownerId: session.user.id, status: { in: ["ACTIVE", "ARCHIVED"] } },
    select: { id: true, title: true, content: true, category: true, classification: true, confidence: true, status: true, createdAt: true },
    orderBy: { updatedAt: "desc" },
  });
  return (
    <main className="workspace-shell">
      <header className="workspace-topbar"><Link className="brand" href="/dashboard"><span className="brand-mark">T</span>التوأم الرقمي</Link><span className="muted">{session.user.name || session.user.email}</span></header>
      <TwinNav />
      <section className="page-heading"><div className="eyebrow">ذاكرة تحت سيطرتك</div><h1>ما الذي يتذكره توأمك؟</h1><p>أضف المعلومات التي توافق على حفظها، وراجعها أو أرشفها أو احذفها متى شئت.</p></section>
      <MemoryManager initial={memories.map((memory) => ({ ...memory, createdAt: memory.createdAt.toISOString() }))} />
    </main>
  );
}
