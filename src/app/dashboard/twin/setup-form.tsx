"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function TwinSetupForm({ ownerName }: { ownerName: string }) {
  const router = useRouter();
  const [displayName, setDisplayName] = useState(ownerName ? `توأم ${ownerName}` : "توأمي الرقمي");
  const [biography, setBiography] = useState("");
  const [tone, setTone] = useState("friendly");
  const [language, setLanguage] = useState("ar");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/v1/twin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName, biography, tone, language, formality: "balanced", interests: [], goals: [], boundaries: [] }),
      });
      if (!response.ok) {
        setError(response.status === 409 ? "لديك توأم رقمي بالفعل. حدّث الصفحة." : "تعذر إنشاء التوأم. تحقق من البيانات وحاول مجدداً.");
        return;
      }
      router.refresh();
    } catch {
      setError("تعذر الاتصال بالخادم. حاول مرة أخرى.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="setup-card" onSubmit={submit}>
      <div className="avatar-orb" aria-hidden="true"><span>✦</span></div>
      <div className="eyebrow">ابدأ ببناء هويتك الرقمية</div>
      <h2>أنشئ توأمك الرقمي الأول</h2>
      <p className="muted">سنبدأ بهوية وأسلوب تواصل تختارهما. بعد ذلك يمكنك إضافة ذكرياتك وأهدافك وحدودك بنفسك.</p>
      <div className="field">
        <label htmlFor="twin-name">اسم الشخصية الرقمية</label>
        <input id="twin-name" required minLength={2} maxLength={80} value={displayName} onChange={(event) => setDisplayName(event.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="twin-bio">نبذة عنك (اختياري)</label>
        <textarea id="twin-bio" rows={3} maxLength={1200} value={biography} onChange={(event) => setBiography(event.target.value)} placeholder="خبراتك واهتماماتك وما تريد أن يعرفه توأمك عنك..." />
      </div>
      <div className="form-two">
        <div className="field">
          <label htmlFor="twin-tone">أسلوب الحديث</label>
          <select id="twin-tone" value={tone} onChange={(event) => setTone(event.target.value)}>
            <option value="friendly">ودود وقريب</option>
            <option value="professional">مهني</option>
            <option value="calm">هادئ ومتزن</option>
            <option value="direct">مباشر ومختصر</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="twin-language">اللغة الأساسية</label>
          <select id="twin-language" value={language} onChange={(event) => setLanguage(event.target.value)}>
            <option value="ar">العربية</option>
            <option value="en">English</option>
          </select>
        </div>
      </div>
      {error ? <p className="error" role="alert">{error}</p> : null}
      <button className="button" type="submit" disabled={busy}>{busy ? "جارٍ إنشاء الهوية..." : "إنشاء توأمي الرقمي"}</button>
      <p className="fine-print">بياناتك خاصة بك. لا يتم نشر التوأم أو السماح له بالتواصل خارج حسابك.</p>
    </form>
  );
}
