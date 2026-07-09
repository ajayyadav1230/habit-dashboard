import { useState } from "react";
import { useTheme } from "../../context/ThemeContext";
import useHabits from "../../hooks/useHabits";
import { aiService } from "../../services/aiService";
import { getWeakestWeekday } from "../../lib/habitUtils";
import useDeviceType from "../../hooks/useDeviceType";

import WeeklyReviewCard from "../../components/WeeklyReviewCard";
import SmartSuggestionsCard from "../../components/SmartSuggestionsCard";
import Card from "../../components/common/Card";

export default function AiCoach() {
  const { SURFACE2, BORDER, TEXT, MUTED, G, G2 } = useTheme();
  const { habits, tracking, addHabit } = useHabits();

  const { isMobile } = useDeviceType();
  const [chatOpen, setChatOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleAddSuggestion = async (suggestion) => {
    await addHabit({
      habit_name: suggestion.habit_name,
      category: suggestion.category,
      color: "#a78bfa",
      target_frequency: "daily"
    });
  };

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
      const responseText = await aiService.askCoach(summary, q);
      setMessages((prev) => [...prev, { role: "assistant", text: responseText }]);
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

  return isMobile ? (
    <div className="fade-in" style={{ display: "flex", flexDirection: "column", gap: 20, paddingBottom: 100 }}>
      {/* Suggestions and Reviews visible on main mobile viewport screen */}
      <SmartSuggestionsCard habits={habits} onAdd={handleAddSuggestion} />
      <WeeklyReviewCard habits={habits} tracking={tracking} />

      {/* Ask AI Trigger Bar */}
      <div
        onClick={() => setChatOpen(true)}
        style={{
          position: "fixed",
          left: 16,
          right: 16,
          bottom: 96,
          background: "rgba(15, 15, 25, 0.85)",
          backdropFilter: "blur(20px)",
          border: `1px solid ${G}44`,
          borderRadius: 16,
          padding: "14px 20px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          boxShadow: "0 8px 30px rgba(0, 0, 0, 0.4)",
          cursor: "pointer",
          zIndex: 900
        }}
      >
        <span style={{ fontSize: 13, color: MUTED }}>💬 Ask AI Coach...</span>
        <span style={{ fontSize: 16, color: G }}>↑</span>
      </div>

      {/* Mobile Chat Bottom Sheet */}
      {chatOpen && (
        <>
          <div
            onClick={() => setChatOpen(false)}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.6)",
              backdropFilter: "blur(4px)",
              zIndex: 9997,
              animation: "fadeIn 0.2s ease"
            }}
          />

          <div
            style={{
              position: "fixed",
              left: 0,
              right: 0,
              bottom: 0,
              top: 40,
              background: "#111118",
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              borderTop: `1px solid ${BORDER}44`,
              display: "flex",
              flexDirection: "column",
              padding: "24px 20px 40px",
              zIndex: 9998,
              boxShadow: "0 -15px 40px rgba(0,0,0,0.6)",
              animation: "slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)"
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: `1px solid ${BORDER}44`, paddingBottom: 14, marginBottom: 14 }}>
              <div>
                <h2 style={{ fontSize: 16, fontWeight: 800, color: TEXT }}>✦ AI Growth Coach</h2>
                <span style={{ fontSize: 10, color: MUTED }}>Ask about your habits & scheduling advice</span>
              </div>
              <button
                onClick={() => setChatOpen(false)}
                style={{ background: "none", border: "none", color: MUTED, fontSize: 18, cursor: "pointer", fontWeight: "bold" }}
              >
                ✕
              </button>
            </div>

            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 12, overflowY: "auto", marginBottom: 16 }}>
              {messages.length === 0 && (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", textAlign: "center", color: MUTED, padding: "0 20px" }}>
                  <span style={{ fontSize: 40, marginBottom: 12 }}>🤖</span>
                  <strong style={{ fontSize: 14, color: TEXT, marginBottom: 4 }}>How can I help you grow today?</strong>
                  <p style={{ fontSize: 12, lineHeight: 1.5, maxWidth: 280 }}>
                    Ask me about your consistency streaks, failures, or tips to stay on track.
                  </p>
                </div>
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
                    border: m.role === "user" ? `1px solid ${G}33` : `1px solid ${BORDER}`
                  }}
                >
                  {m.text}
                </div>
              ))}
              {loading && <div style={{ color: MUTED, fontSize: 12, alignSelf: "flex-start" }}>Thinking…</div>}
            </div>

            <div style={{ display: "flex", gap: 10 }}>
              <input
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && ask()}
                placeholder="Ask about your habit stats..."
                style={{
                  flex: 1, padding: "12px 16px", borderRadius: 12, border: `1px solid ${BORDER}`,
                  background: SURFACE2, color: TEXT, fontSize: 13, outline: "none"
                }}
              />
              <button
                onClick={ask}
                disabled={loading}
                style={{
                  padding: "0 20px", borderRadius: 12, border: "none",
                  background: `linear-gradient(135deg, ${G}, ${G2})`, color: "#000",
                  fontWeight: 700, cursor: "pointer", opacity: loading ? 0.6 : 1
                }}
              >
                Ask
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  ) : (
    <div className="fade-in" style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 24, paddingBottom: 60 }}>
      {/* Left Chatbot Column */}
      <Card style={{ display: "flex", flexDirection: "column", minHeight: "550px" }}>
        <div style={{ borderBottom: `1px solid ${BORDER}44`, paddingBottom: 14, marginBottom: 14 }}>
          <h2 style={{ fontSize: 18, fontWeight: 800, color: TEXT }}>✦ Personal Growth AI Coach</h2>
          <p style={{ fontSize: 11, color: MUTED, marginTop: 2 }}>Cognitive counseling & direct data check-in</p>
        </div>

        {/* Chat log */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 12, overflowY: "auto", paddingRight: 6, marginBottom: 16 }}>
          {messages.length === 0 && (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", textAlign: "center", color: MUTED, padding: "0 24px" }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>🤖</div>
              <h3 style={{ fontSize: 14, fontWeight: 700, color: TEXT, marginBottom: 4 }}>How can I help you build today?</h3>
              <p style={{ fontSize: 12, lineHeight: 1.5, maxWidth: "340px" }}>
                Ask me about your habits, failures, weakest days, or ask for strategies to stop procrastinating. E.g., "Why did I fail my gym runs last Saturday?"
              </p>
            </div>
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
          {loading && <div style={{ color: MUTED, fontSize: 12, alignSelf: "flex-start" }}>Thinking…</div>}
        </div>

        {/* Inputs */}
        <div style={{ display: "flex", gap: 10 }}>
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") ask();
            }}
            placeholder="Ask about your habit index stats..."
            style={{
              flex: 1,
              padding: "12px 16px",
              borderRadius: 10,
              border: `1px solid ${BORDER}`,
              background: SURFACE2,
              color: TEXT,
              fontSize: 13,
              outline: "none"
            }}
          />
          <button
            onClick={ask}
            disabled={loading}
            style={{
              padding: "0 20px",
              borderRadius: 10,
              border: "none",
              background: `linear-gradient(135deg,${G},${G2})`,
              color: "#000",
              fontWeight: 700,
              cursor: "pointer",
              opacity: loading ? 0.6 : 1,
            }}
          >
            Ask Coach
          </button>
        </div>
      </Card>

      {/* Right Column: Weekly summaries & complementary suggestion logs */}
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <WeeklyReviewCard habits={habits} tracking={tracking} />
        <SmartSuggestionsCard habits={habits} onAdd={handleAddSuggestion} />
      </div>
    </div>
  );
}
