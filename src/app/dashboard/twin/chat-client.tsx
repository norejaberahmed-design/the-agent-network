"use client";

import { useEffect, useRef, useState } from "react";

type Message = { id: string; role: "USER" | "TWIN"; content: string; createdAt: string };
type Conversation = { id: string; title: string; messages: Message[] };

export function TwinChatClient() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState("");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<"model" | "offline" | "unknown">("unknown");
  const [error, setError] = useState("");
  const bottom = useRef<HTMLDivElement>(null);
  const active = conversations.find((item) => item.id === activeId);

  useEffect(() => {
    async function initialize() {
      const response = await fetch("/api/v1/twin/conversations", { cache: "no-store" });
      if (!response.ok) return;
      const body = await response.json();
      const items = body.data as Conversation[];
      if (items.length) {
        setConversations(items);
        setActiveId(items[0].id);
        return;
      }
      const created = await fetch("/api/v1/twin/conversations", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: "{}",
      });
      if (!created.ok) return;
      const newBody = await created.json();
      const first = { ...newBody.data, messages: [] };
      setConversations([first]);
      setActiveId(first.id);
    }
    void initialize();
  }, []);
  useEffect(() => { bottom.current?.scrollIntoView({ behavior: "smooth" }); }, [active?.messages.length]);

  async function createConversation() {
    setError("");
    const response = await fetch("/api/v1/twin/conversations", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
    if (!response.ok) { setError("تعذر بدء محادثة جديدة."); return; }
    const body = await response.json();
    const item = { ...body.data, messages: [] };
    setConversations((current) => [item, ...current]);
    setActiveId(item.id);
  }

  async function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!text.trim() || !activeId || busy) return;
    setBusy(true); setError("");
    const value = text.trim(); setText("");
    const optimistic: Message = { id: `local-${Date.now()}`, role: "USER", content: value, createdAt: new Date().toISOString() };
    setConversations((current) => current.map((item) => item.id === activeId ? { ...item, messages: [...item.messages, optimistic] } : item));
    try {
      const response = await fetch(`/api/v1/twin/conversations/${activeId}/messages`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ content: value }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error("send");
      setMode(body.data.mode);
      setConversations((current) => current.map((item) => item.id === activeId ? {
        ...item,
        title: item.title === "محادثة جديدة" ? value.slice(0, 48) : item.title,
        messages: [...item.messages.filter((message) => message.id !== optimistic.id), body.data.userMessage, body.data.twinMessage],
      } : item));
    } catch {
      setError("تعذر إرسال الرسالة. قد تكون حفظت محلياً في هذه الشاشة فقط؛ حاول مجدداً.");
    } finally { setBusy(false); }
  }

  return (
    <div className="chat-layout">
      <aside className="conversation-sidebar">
        <button type="button" className="button full-button" onClick={createConversation}>＋ محادثة جديدة</button>
        {conversations.map((item) => <button type="button" key={item.id} className={item.id === activeId ? "conversation-link active" : "conversation-link"} onClick={() => setActiveId(item.id)}>{item.title || "محادثة جديدة"}</button>)}
      </aside>
      <section className="chat-panel">
        <div className="chat-header"><div><div className="eyebrow">مساحة خاصة</div><strong>حوار مع توأمك الرقمي</strong></div><span className={mode === "model" ? "status-dot live" : "status-dot"}>{mode === "model" ? "الذكاء الاصطناعي متصل" : mode === "offline" ? "وضع دون نموذج" : "بانتظار الاتصال"}</span></div>
        <div className="chat-messages">
          {!active || active.messages.length === 0 ? <div className="chat-empty"><div className="avatar-orb small-orb">✦</div><h2>ابدأ حواراً مع شخصيتك الرقمية</h2><p>سيتحدث التوأم وفق إعداداتك والذكريات التي وافقت على حفظها. لا يتم إرسال أي إجراء خارجي من هذه المحادثة.</p></div> : active.messages.map((message) => <div key={message.id} className={message.role === "USER" ? "chat-bubble user-bubble" : "chat-bubble twin-bubble"}><span>{message.role === "USER" ? "أنت" : "توأمك الرقمي"}</span><p>{message.content}</p></div>)}
          <div ref={bottom} />
        </div>
        {error ? <p className="error chat-error" role="alert">{error}</p> : null}
        <form className="chat-composer" onSubmit={send}>
          <textarea rows={2} maxLength={8000} value={text} onChange={(e) => setText(e.target.value)} placeholder="اكتب ما تريد أن تناقشه مع توأمك..." disabled={!activeId || busy} />
          <button className="button" type="submit" disabled={!activeId || !text.trim() || busy}>{busy ? "..." : "إرسال"}</button>
        </form>
        <p className="fine-print">التوأم الرقمي تمثيل اصطناعي وليس الشخص الحقيقي. عند ربط نموذج، تُرسل رسائلك إليه؛ ولا تُرسل بيانات ملفك وذكرياتك إلا إذا فعّلت الموافقة في إعدادات الشخصية. لا تتوفر قدرات الصوت أو تنفيذ الأعمال الخارجية في هذه النسخة.</p>
      </section>
    </div>
  );
}
