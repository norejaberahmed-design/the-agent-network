import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { TwinSetupForm } from "./twin/setup-form";
import { TwinNav } from "./twin-nav";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");

  const twin = await prisma.digitalTwin.findUnique({ where: { ownerId: session.user.id } });
  if (!twin) {
    return (
      <main className="workspace-shell">
        <header className="workspace-topbar"><Link className="brand" href="/"><span className="brand-mark">T</span>التوأم الرقمي</Link><span className="muted">{session.user.name || session.user.email}</span></header>
        <section className="setup-intro"><div className="eyebrow">YOUR DIGITAL HUMAN TWIN</div><h1>ابدأ ببناء نسختك الرقمية التي تتحكم بها.</h1><p>شخصية رقمية تتشكل من المعلومات التي تختار مشاركتها، وتتحدث بأسلوبك، وتساعدك على التفكير والعمل ضمن حدودك.</p></section>
        <TwinSetupForm ownerName={session.user.name || ""} />
      </main>
    );
  }

  const [memoryCount, conversationCount] = await Promise.all([
    prisma.twinMemory.count({ where: { twinId: twin.id, ownerId: session.user.id, status: "ACTIVE" } }),
    prisma.twinConversation.count({ where: { twinId: twin.id, ownerId: session.user.id } }),
  ]);

  return (
    <main className="workspace-shell">
      <header className="workspace-topbar"><Link className="brand" href="/dashboard"><span className="brand-mark">T</span>التوأم الرقمي</Link><span className="muted">{session.user.name || session.user.email}</span></header>
      <TwinNav />
      <section className="twin-welcome">
        <div className="twin-presence"><div className="avatar-orb" style={twin.avatarUrl ? { backgroundImage: `url("${twin.avatarUrl}")`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}>{twin.avatarUrl ? null : <span>✦</span>}</div><div><div className="eyebrow">هويتك الرقمية الخاصة</div><h1>{twin.displayName}</h1><p>{twin.biography || "شخصيتك الرقمية تبدأ من هنا. أضف معلوماتك واهتماماتك لتشكيل هويتها."}</p></div></div>
        <Link className="button" href="/dashboard/twin/profile">تخصيص الشخصية</Link>
      </section>
      <section className="metric-grid">
        <article className="metric-card"><span>ذكريات نشطة</span><strong>{memoryCount}</strong><Link href="/dashboard/twin/memories">إدارة الذاكرة ←</Link></article>
        <article className="metric-card"><span>المحادثات الخاصة</span><strong>{conversationCount}</strong><Link href="/dashboard/twin/chat">فتح المحادثة ←</Link></article>
        <article className="metric-card"><span>اللغة الأساسية</span><strong>{twin.language === "ar" ? "العربية" : "English"}</strong><Link href="/dashboard/twin/profile">إعدادات الهوية ←</Link></article>
      </section>
      <section className="dashboard-grid">
        <article className="feature-card feature-primary"><div className="eyebrow">01 / TALK</div><h2>تحدث مع شخصيتك الرقمية</h2><p>ناقش الأفكار والأهداف، واختبر كيف تستخدم الشخصية المعلومات التي وافقت على حفظها.</p><Link className="button" href="/dashboard/twin/chat">ابدأ محادثة</Link></article>
        <article className="feature-card"><div className="eyebrow">02 / MEMORY</div><h2>ذاكرة تبنيها أنت</h2><p>أضف الحقائق والتفضيلات والأهداف. يمكنك مراجعة كل معلومة أو أرشفتها أو حذفها.</p><Link className="text-button" href="/dashboard/twin/memories">افتح مركز الذاكرة ←</Link></article>
        <article className="feature-card"><div className="eyebrow">03 / PERSONA</div><h2>أسلوب يعكس اختياراتك</h2><p>حدد نبرة الحديث، درجة الرسمية، أسلوب التواصل، وطريقة تفضيلك لاتخاذ القرار.</p><Link className="text-button" href="/dashboard/twin/profile">اضبط الشخصية ←</Link></article>
      </section>
      <section className="trust-note"><strong>التحكم لك دائماً</strong><p>هذه النسخة لا ترسل رسائل أو تنفذ مشتريات أو تعاقدات أو أي إجراء خارجي. ربط الذكاء الاصطناعي اختياري، والصوت والصورة الرمزية والتصرفات المفوضة مراحل لاحقة تحتاج موافقات مستقلة.</p></section>
    </main>
  );
}
