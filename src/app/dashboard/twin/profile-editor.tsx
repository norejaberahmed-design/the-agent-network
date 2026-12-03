"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Profile = {
  displayName: string;
  biography: string;
  avatarUrl: string | null;
  shareContextWithModel: boolean;
  language: string;
  tone: string;
  formality: string;
  communicationStyle: string;
  decisionStyle: string;
  interests: string[];
  goals: string[];
  boundaries: string[];
};

const splitList = (value: string) =>
  value.split(/[،,\n]/).map((item) => item.trim()).filter(Boolean).slice(0, 20);

export function ProfileEditor({ initial }: { initial: Profile }) {
  const router = useRouter();
  const [profile, setProfile] = useState({ ...initial });
  const [avatarUrl, setAvatarUrl] = useState(initial.avatarUrl ?? "");
  const [interests, setInterests] = useState(initial.interests.join("، "));
  const [goals, setGoals] = useState(initial.goals.join("، "));
  const [boundaries, setBoundaries] = useState(initial.boundaries.join("، "));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  function update<K extends keyof Profile>(key: K, value: Profile[K]) {
    setProfile((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/v1/twin", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...profile,
          avatarUrl: avatarUrl.trim() || null,
          interests: splitList(interests),
          goals: splitList(goals),
          boundaries: splitList(boundaries),
        }),
      });
      if (!response.ok) throw new Error("save");
      setMessage("تم حفظ إعدادات الشخصية الرقمية.");
      router.refresh();
    } catch {
      setMessage("لم نتمكن من الحفظ. حاول مرة أخرى.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="editor-card" onSubmit={submit}>
      <div className="form-two">
        <div className="field">
          <label htmlFor="profile-name">اسم التوأم</label>
          <input id="profile-name" required minLength={2} maxLength={80} value={profile.displayName} onChange={(event) => update("displayName", event.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="profile-language">لغة التفاعل</label>
          <select id="profile-language" value={profile.language} onChange={(event) => update("language", event.target.value)}>
            <option value="ar">العربية</option><option value="en">English</option>
          </select>
        </div>
      </div>
      <div className="field">
        <label htmlFor="profile-avatar">رابط صورة الشخصية (HTTPS)</label>
        <input id="profile-avatar" type="url" inputMode="url" placeholder="https://..." value={avatarUrl} onChange={(event) => setAvatarUrl(event.target.value)} />
        <span className="fine-print">اختياري. استخدم صورة تملك حق استخدامها؛ لا يتم رفع الصورة إلى خادمنا في هذه النسخة.</span>
      </div>
      <label className="consent-row">
        <input type="checkbox" checked={profile.shareContextWithModel} onChange={(event) => update("shareContextWithModel", event.target.checked)} />
        <span><strong>أسمح باستخدام ملفي الشخصي وذكرياتي غير شديدة الحساسية مع نموذج الذكاء الاصطناعي</strong><small>عند التفعيل، قد تُرسل النبذة والتفضيلات والأهداف والذكريات المصنفة كسياقية أو خاصة إلى مزود النموذج الذي تضبطه. الذكريات شديدة الحساسية لا تُرسل أبداً.</small></span>
      </label>
      <div className="field">
        <label htmlFor="profile-bio">نبذة عن صاحب الهوية</label>
        <textarea id="profile-bio" rows={4} maxLength={1200} value={profile.biography} onChange={(event) => update("biography", event.target.value)} />
      </div>
      <div className="form-two">
        <div className="field">
          <label htmlFor="profile-tone">نبرة الحديث</label>
          <select id="profile-tone" value={profile.tone} onChange={(event) => update("tone", event.target.value)}>
            <option value="friendly">ودود وقريب</option><option value="professional">مهني</option><option value="calm">هادئ</option><option value="direct">مباشر</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="profile-formality">درجة الرسمية</label>
          <select id="profile-formality" value={profile.formality} onChange={(event) => update("formality", event.target.value)}>
            <option value="casual">غير رسمي</option><option value="balanced">متوازن</option><option value="formal">رسمي</option>
          </select>
        </div>
      </div>
      <div className="field">
        <label htmlFor="profile-style">كيف تحب أن تتواصل؟</label>
        <textarea id="profile-style" rows={3} maxLength={600} value={profile.communicationStyle} onChange={(event) => update("communicationStyle", event.target.value)} placeholder="مثلاً: أحب الإجابات الواضحة مع أمثلة عملية..." />
      </div>
      <div className="field">
        <label htmlFor="profile-decisions">كيف تفضّل اتخاذ القرارات؟</label>
        <textarea id="profile-decisions" rows={3} maxLength={600} value={profile.decisionStyle} onChange={(event) => update("decisionStyle", event.target.value)} placeholder="مثلاً: قارن الخيارات واذكر المخاطر قبل التوصية..." />
      </div>
      <div className="field">
        <label htmlFor="profile-interests">اهتماماتك (افصل بينها بفاصلة)</label>
        <input id="profile-interests" value={interests} onChange={(event) => setInterests(event.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="profile-goals">أهدافك</label>
        <textarea id="profile-goals" rows={2} value={goals} onChange={(event) => setGoals(event.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="profile-boundaries">ما الذي لا تريد من التوأم فعله؟</label>
        <textarea id="profile-boundaries" rows={3} value={boundaries} onChange={(event) => setBoundaries(event.target.value)} placeholder="مثلاً: لا يتواصل مع أحد باسمي ولا يشارك بياناتي..." />
      </div>
      {message ? <p className="notice" role="status">{message}</p> : null}
      <button className="button" type="submit" disabled={busy}>{busy ? "جارٍ الحفظ..." : "حفظ الشخصية"}</button>
    </form>
  );
}
