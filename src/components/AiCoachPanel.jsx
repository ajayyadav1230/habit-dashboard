import { useState } from "react";
import supabase from "../supabase";
import { useTheme } from "../context/ThemeContext";

function parseDate(s) {
  const [y, m, d] = s.split("-");
  return new Date(y, m - 1, d);
}

function getWeakestWeekday(habitId, tracking) {
  const rows = tracking.filter((t) => String(t.habit_id) === String(habitId));
  const byDay = {};
  rows.forEach((t) => {
    const wd = parseDate(t.date).toLocaleDateString("en", { weekday: "long" });
    byDay[wd] = byDay[wd] || { total: 0, done: 0 };
    byDay[wd].total++;
    if (t.completed) byDay[wd].done++;
  });
  let weakest = null,
    weakestRate = 1;
  Object.entries(byDay).forEach(([day, v]) => {
    const rate = v.total ? v.done / v.total : 1;
    if (rate < weakestRate) {
      weakestRate = rate;
      weakest = day;
    }
  });
  return { day: weakest, rate: weakestRate };
}

export default function AiCoachPanel({ habits, tracking }) {
  const { SURFACE, SURFACE2, BORDER, TEXT, MUTED, G, G2 } = useTheme();
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const ask = async () => {
    if (!question.trim()) return;
    const q = question.trim();
    setMessages((prev) => [...prev, { role: "user", text: q }]);
    setQuestion("");
    setLoading(true);

    const summary = habits
      .map((h) => {
        const rows = tracking.filter((t) => String(t.habit_id) === String(h.habit_id));
        const done = rows.filter((t) => t.completed).length;
        const weak = getWeakestWeekday(h.habit_id, tracking);
        return `${h.habit_name} (${h.category}): ${done}/${rows.length} days completed. Weakest day: ${
          weak.day || "n/a"
        } (${Math.round((weak.rate || 0) * 100)}% on that day).`;
      })
      .join("\n");

    try {
      const { data, error } = await supabase.functions.invoke("ai-coach", {
        body: {
          max_tokens: 400,
          system:
            "You are a blunt, encouraging personal habit coach. Answer the user's question about their habit data directly in 2-4 short sentences. Be specific and reference their actual data. No markdown formatting.",
          messages: [{ role: "user", content: `My habit data:\n${summary}\n\nQuestion: ${q}` }],
        },
      });
      if (error) throw error;
      const text = data.content?.map((c) => c.text || "").join("") || "I couldn't generate an answer right now.";
      setMessages((prev) => [...prev, { role: "assistant", text }]);
    } catch (err) {
      console.error("AI COACH ERROR:", err);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: "I couldn't reach the AI coach right now. Try again in a moment." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 16, padding: 24 }}>
      <div
        style={{
          fontSize: 13,
          fontWeight: 600,
          marginBottom: 16,
          color: MUTED,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
        }}
      >
        Ask Your AI Coach
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 16, maxHeight: 260, overflowY: "auto" }}>
        {messages.length === 0 && (
          <p style={{ color: MUTED, fontSize: 13 }}>Try: "Why am I failing No Sugar?" or "What should I focus on this week?"</p>
        )}
        {messages.map((m, i) => (
          <div
            key={i}
            style={{
              alignSelf: m.role === "user" ? "flex-end" : "flex-start",
              maxWidth: "85%",
              padding: "10px 14px",
              borderRadius: 12,
              background: m.role === "user" ? `${G}15` : SURFACE2,
              color: TEXT,
              fontSize: 13,
              lineHeight: 1.5,
              border: m.role === "user" ? `1px solid ${G}33` : `1px solid ${BORDER}`,
            }}
          >
            {m.text}
          </div>
        ))}
        {loading && <div style={{ color: MUTED, fontSize: 13 }}>Thinking…</div>}
      </div>

      <div style={{ display: "flex", gap: 10 }}>
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") ask();
          }}
          placeholder="Ask about your habits…"
          style={{
            flex: 1,
            padding: "10px 14px",
            borderRadius: 10,
            border: `1px solid ${BORDER}`,
            background: SURFACE2,
            color: TEXT,
            fontSize: 13,
          }}
        />
        <button
          onClick={ask}
          disabled={loading}
          style={{
            padding: "10px 18px",
            borderRadius: 10,
            border: "none",
            background: `linear-gradient(135deg,${G},${G2})`,
            color: "#000",
            fontWeight: 700,
            cursor: "pointer",
            opacity: loading ? 0.6 : 1,
          }}
        >
          Ask
        </button>
      </div>
    </div>
  );
}
