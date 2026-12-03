"use client";

import Link from "next/link";
import { useState } from "react";

type Memory = {
  id: string; title: string; content: string; category: string; classification: string;
  confidence: number; status: string; createdAt: string;
};

export function MemoryManager({ initial }: { initial: Memory[] }) {
  const [memories, setMemories] = useState(initial);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("fact");
  const [classification, setClassification] = useState("PRIVATE");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function addMemory(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/v1/twin/memories", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content, category, classification }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error("save");
      setMemories((current) => [{ ...body.data, confidence: 1, status: "ACTIVE" }, ...current]);
      setTitle(""); setContent("");
    } catch { setError("تعذر حفظ الذاكرة. حاول مرة أخرى."); }
    finally { setBusy(false); }
  }

  async function changeStatus(id: string, status: "ACTIVE" | "ARCHIVED" | "DELETED") {
    const response = await fetch(`/api/v1/twin/memories/${id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }),
    });
    if (response.ok) setMemories((current) => status === "DELETED" ? current.filter((item) => item.id !== id) : current.map((item) => item.id === id ? { ...item, status } : item));
  }

  return (
    <div className="memory-layout">
      <form className="editor-card" onSubmit={addMemory}>
        <div className="eyebrow">ذاكرة يوافق عليها صاحبها</div>
        <h2>أضف معلومة إلى ذاكرة توأمك</h2>
        <p className="muted">لا يتعلم التوأم معلومة شخصية تلقائياً من هذه الصفحة؛ أنت تختار ما تحفظه ويمكنك أرشفته أو حذفه.</p>
        <div className="field"><label htmlFor="memory-title">عنوان الذاكرة</label><input id="memory-title" required minLength={2} maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} /></div>
        <div className="field"><label htmlFor="memory-content">المعلومة</label><textarea id="memory-content" required minLength={2} maxLength={5000} rows={5} value={content} onChange={(e) => setContent(e.target.value)} /></div>
        <div className="form-two">
          <div className="field"><label htmlFor="memory-category">النوع</label><select id="memory-category" value={category} onChange={(e) => setCategory(e.target.value)}><option value="fact">معلومة</option><option value="preference">تفضيل</option><option value="goal">هدف</option><option value="experience">تجربة</option><option value="relationship">علاقة</option><option value="work_context">سياق عمل</option></select></div>
          <div className="field"><label htmlFor="memory-class">الخصوصية</label><select id="memory-class" value={classification} onChange={(e) => setClassification(e.target.value)}><option value="CONTEXTUAL">سياقية</option><option value="PRIVATE">خاصة</option><option value="HIGHLY_SENSITIVE">شديدة الحساسية</option></select></div>
        </div>
        {error ? <p className="error" role="alert">{error}</p> : null}
        <button className="button" type="submit" disabled={busy}>{busy ? "جارٍ الحفظ..." : "حفظ في الذاكرة"}</button>
      </form>
      <section className="memory-list">
        <div className="section-heading"><div><div className="eyebrow">محتوى الذاكرة</div><h2>ذكرياتك المحفوظة</h2></div><div className="memory-heading-actions"><span className="pill">{memories.filter((item) => item.status === "ACTIVE").length} نشطة</span><Link className="text-button" href="/api/v1/twin/memories/export" download>تصدير الذاكرة ↓</Link></div></div>
        {memories.length === 0 ? <div className="empty-state">لا توجد ذكريات بعد. أضف أول معلومة تريد أن يعرفها توأمك.</div> : memories.map((memory) => (
          <article className="memory-card" key={memory.id}>
            <div className="memory-card-top"><strong>{memory.title}</strong><span className="pill">{memory.status === "ACTIVE" ? "نشطة" : "مؤرشفة"}</span></div>
            <p>{memory.content}</p>
            <div className="memory-meta"><span>{memory.category}</span><span>{memory.classification === "HIGHLY_SENSITIVE" ? "شديدة الحساسية" : memory.classification === "CONTEXTUAL" ? "سياقية" : "خاصة"}</span></div>
            <div className="memory-actions">
              {memory.status === "ACTIVE" ? <button type="button" className="text-button" onClick={() => changeStatus(memory.id, "ARCHIVED")}>أرشفة</button> : <button type="button" className="text-button" onClick={() => changeStatus(memory.id, "ACTIVE")}>استعادة</button>}
              <button type="button" className="text-button danger-text" onClick={() => changeStatus(memory.id, "DELETED")}>حذف</button>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
