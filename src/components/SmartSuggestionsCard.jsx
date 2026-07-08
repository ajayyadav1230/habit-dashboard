import { useState } from "react";
import { useTheme } from "../context/ThemeContext";
import { aiService } from "../services/aiService";

export default function SmartSuggestionsCard({ habits, onAdd }) {
  const { SURFACE, SURFACE2, BORDER, TEXT, MUTED, G, G2 } = useTheme();
  const [suggestions, setSuggestions] = useState(null);
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true);
    try {
      const data = await aiService.generateSuggestions(habits);
      setSuggestions(data);
    } catch (err) {
      console.error("Error generating suggestions:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 16, padding: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: MUTED, letterSpacing: "0.08em", textTransform: "uppercase" }}>
          Smart Suggestions
        </div>
        <button
          onClick={generate}
          disabled={loading}
          style={{
            padding: "8px 14px",
            borderRadius: 8,
            border: "none",
            background: `${G}15`,
            color: G,
            cursor: "pointer",
            fontSize: 12,
            fontWeight: 700,
          }}
        >
          {loading ? "Thinking…" : "Suggest Habits"}
        </button>
      </div>
      {!suggestions && !loading && <p style={{ color: MUTED, fontSize: 13 }}>Get AI-suggested habits based on what you already track.</p>}
      {suggestions && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {suggestions.map((s, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 12,
                background: SURFACE2,
                borderRadius: 10,
                padding: 14,
                border: `1px solid ${BORDER}`,
              }}
            >
              <div>
                <div style={{ fontWeight: 700, color: TEXT, fontSize: 14 }}>{s.habit_name}</div>
                <div style={{ fontSize: 12, color: MUTED, marginTop: 2 }}>
                  {s.category} · {s.reason}
                </div>
              </div>
              <button
                onClick={() => onAdd(s)}
                style={{
                  padding: "6px 12px",
                  borderRadius: 8,
                  border: "none",
                  background: `linear-gradient(135deg,${G},${G2})`,
                  color: "#000",
                  fontWeight: 700,
                  cursor: "pointer",
                  fontSize: 12,
                  flexShrink: 0,
                }}
              >
                + Add
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
