import { useState, useRef, useEffect } from "react";
import { sendChat } from "../api/client";

function renderText(text) {
  // Convert **bold** to <strong> and newlines to <br>
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    return part.split('\n').map((line, j) => (
      <span key={`${i}-${j}`}>{line}{j < part.split('\n').length - 1 && <br />}</span>
    ));
  });
}

export default function ChatWindow({ sessionId, customerId, cartId, onCartUpdate, onApprovalNeeded, onBudgetDetected }) {
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hi! I'm your AI shopping assistant. Tell me what you're looking for — for example, \"I need a laptop under ₹70,000\"." }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;

    const history = messages.filter((m) => m.role !== "system");
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setInput("");
    setLoading(true);

    try {
      const res = await sendChat({ session_id: sessionId, customer_id: customerId, cart_id: cartId, message: text, history });
      const { reply, requires_approval, order_summary, session_budget } = res.data;
      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
      onCartUpdate();
      if (session_budget) onBudgetDetected(session_budget);
      if (requires_approval && order_summary) onApprovalNeeded(order_summary);
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", content: "Something went wrong. Please try again." }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
  };

  return (
    <div style={s.card}>
      {/* Header */}
      <div style={s.header}>
        <div style={s.headerLeft}>
          <div style={s.avatar}>AI</div>
          <div>
            <div style={s.headerTitle}>Shopping Assistant</div>
            <div style={s.headerSub}>
              <span style={s.onlineDot} /> Online
            </div>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div style={s.messages}>
        {messages.map((m, i) => (
          <div key={i} style={m.role === "user" ? s.userRow : s.agentRow}>
            {m.role === "assistant" && <div style={s.agentAvatar}>AI</div>}
            <div style={m.role === "user" ? s.userBubble : s.agentBubble}>
              {m.role === "user" ? m.content : renderText(m.content)}
            </div>
          </div>
        ))}
        {loading && (
          <div style={s.agentRow}>
            <div style={s.agentAvatar}>AI</div>
            <div style={s.typingBubble}>
              <span style={s.dot1} /><span style={s.dot2} /><span style={s.dot3} />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={s.inputArea}>
        <input
          style={s.input}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Ask me anything about our products..."
          disabled={loading}
        />
        <button style={{ ...s.sendBtn, opacity: (!input.trim() || loading) ? 0.5 : 1 }} onClick={send} disabled={loading || !input.trim()}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
          </svg>
          Send
        </button>
      </div>
    </div>
  );
}

const s = {
  card: { flex: 1, display: "flex", flexDirection: "column", background: "#fff", borderRadius: 12, border: "1px solid #e5e7eb", overflow: "hidden", height: "calc(100vh - 116px)" },
  header: { padding: "14px 20px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", justifyContent: "space-between" },
  headerLeft: { display: "flex", alignItems: "center", gap: 10 },
  avatar: { width: 36, height: 36, borderRadius: 10, background: "#2563eb", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700 },
  headerTitle: { fontSize: 14, fontWeight: 600, color: "#111" },
  headerSub: { fontSize: 11, color: "#6b7280", display: "flex", alignItems: "center", gap: 4, marginTop: 1 },
  onlineDot: { width: 6, height: 6, borderRadius: "50%", background: "#16a34a", display: "inline-block" },
  messages: { flex: 1, overflowY: "auto", padding: "20px", display: "flex", flexDirection: "column", gap: 16 },
  agentRow: { display: "flex", alignItems: "flex-end", gap: 8 },
  userRow: { display: "flex", justifyContent: "flex-end" },
  agentAvatar: { width: 28, height: 28, borderRadius: 8, background: "#eff6ff", color: "#2563eb", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700, flexShrink: 0 },
  agentBubble: { maxWidth: "72%", background: "#f9fafb", border: "1px solid #f3f4f6", borderRadius: "12px 12px 12px 2px", padding: "10px 14px", fontSize: 13.5, lineHeight: 1.6, color: "#1f2937" },
  userBubble: { maxWidth: "72%", background: "#2563eb", borderRadius: "12px 12px 2px 12px", padding: "10px 14px", fontSize: 13.5, lineHeight: 1.6, color: "#fff", whiteSpace: "pre-wrap" },
  typingBubble: { background: "#f9fafb", border: "1px solid #f3f4f6", borderRadius: "12px 12px 12px 2px", padding: "12px 16px", display: "flex", gap: 4, alignItems: "center" },
  dot1: { width: 6, height: 6, borderRadius: "50%", background: "#9ca3af", display: "inline-block", animation: "none" },
  dot2: { width: 6, height: 6, borderRadius: "50%", background: "#9ca3af", display: "inline-block" },
  dot3: { width: 6, height: 6, borderRadius: "50%", background: "#9ca3af", display: "inline-block" },
  inputArea: { padding: "12px 16px", borderTop: "1px solid #f3f4f6", display: "flex", gap: 8, alignItems: "center", background: "#fff" },
  input: { flex: 1, border: "1px solid #e5e7eb", borderRadius: 8, padding: "10px 14px", fontSize: 13.5, color: "#111", outline: "none", background: "#f9fafb" },
  sendBtn: { display: "flex", alignItems: "center", gap: 6, padding: "10px 16px", background: "#2563eb", color: "#fff", border: "none", borderRadius: 8, fontWeight: 600, fontSize: 13, cursor: "pointer" },
};
