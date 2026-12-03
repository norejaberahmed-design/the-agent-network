import Link from "next/link";

const pillars = [
  { number: "01", title: "هوية رقمية تملكها", body: "أنشئ شخصية رقمية بهوية وأسلوب تختارهما، مع فصل واضح بينك وبين التمثيل الاصطناعي." },
  { number: "02", title: "ذاكرة بموافقتك", body: "أنت تحدد ما يتذكره توأمك، وتستطيع مراجعة كل معلومة أو تصحيحها أو حذفها." },
  { number: "03", title: "قدرات تحت سيطرتك", body: "ابدأ بالحوار والتفكير. لا توجد أفعال خارجية أو صلاحيات تلقائية دون تفويض صريح." },
];

export default function HomePage() {
  return (
    <main className="landing-shell">
      <header className="landing-nav">
        <Link className="brand" href="/"><span className="brand-mark">T</span>THE DIGITAL TWIN</Link>
        <Link className="button button-outline" href="/sign-in">دخول المالك</Link>
      </header>
      <section className="landing-hero">
        <div className="hero-orbit" aria-hidden="true"><div className="orbit-ring ring-one" /><div className="orbit-ring ring-two" /><div className="hero-avatar"><span>✦</span></div><span className="orbit-dot dot-one" /><span className="orbit-dot dot-two" /><span className="orbit-dot dot-three" /></div>
        <div className="hero-copy">
          <div className="eyebrow">YOUR IDENTITY · YOUR DIGITAL PRESENCE</div>
          <h1>نسختك الرقمية،<br /><em>بصمتك أنت.</em></h1>
          <p>توأم رقمي يتعلم من المعلومات التي تختار مشاركتها، ويحاكي أسلوبك في التواصل، ويساعدك على التفكير والعمل مع بقاء الهوية والقرار والصلاحيات بيدك.</p>
          <div className="actions"><Link className="button" href="/sign-in">ادخل إلى توأمك الرقمي</Link><a className="text-button" href="https://github.com/norejaberahmed-design/the-agent-network" target="_blank" rel="noreferrer">عن المشروع ↗</a></div>
          <div className="hero-caption"><span className="status-dot live" /> هوية خاصة · ذاكرة بموافقة · تحكم كامل</div>
        </div>
      </section>
      <section className="landing-pillars">
        <div className="section-kicker">THE FOUNDATION</div>
        <h2>ليس مجرد مساعد آخر.</h2>
        <p className="section-intro">إنها مساحة لبناء تمثيل رقمي مستمر لك، لا يدّعي أنه أنت ولا يتجاوز ما تسمح به.</p>
        <div className="pillar-grid">{pillars.map((item) => <article className="pillar-card" key={item.number}><span>{item.number}</span><h3>{item.title}</h3><p>{item.body}</p></article>)}</div>
      </section>
      <footer className="landing-footer"><span>THE DIGITAL TWIN</span><span>التوأم الرقمي ليس الإنسان الحقيقي؛ إنه تمثيل اصطناعي تحت سيطرته.</span></footer>
    </main>
  );
}
