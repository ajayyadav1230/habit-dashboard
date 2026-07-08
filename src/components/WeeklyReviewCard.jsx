import { useState } from "react";
import { useTheme } from "../context/ThemeContext";
import { aiService } from "../services/aiService";

export default function WeeklyReviewCard({ habits, tracking }) {
  const { SURFACE, SURFACE2, BORDER, TEXT, MUTED, G } = useTheme();
  const [review, setReview] = useState(null);
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true);
    try {
      const data = await aiService.generateWeeklyReview(habits, tracking);
      setReview(data);
    } catch (err) {
      console.error("Error generating weekly review:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 16, padding: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: MUTED, letterSpacing: "0.08em", textTransform: "uppercase" }}>
          Weekly Review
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
          {loading ? "Generating…" : review ? "↺ Regenerate" : "Generate"}
        </button>
      </div>

      {!review && !loading && <p style={{ color: MUTED, fontSize: 13 }}>Generate your AI-written weekly summary.</p>}

      {review && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <div style={{ fontSize: 11, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em" }}>Completion</div>
            <div style={{ fontSize: 32, fontWeight: 800, color: G }}>{review.completion}%</div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div style={{ background: SURFACE2, borderRadius: 10, padding: 14 }}>
              <div style={{ fontSize: 11, color: MUTED, marginBottom: 4 }}>Best Habit</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: TEXT }}>{review.bestHabit}</div>
            </div>
            <div style={{ background: SURFACE2, borderRadius: 10, padding: 14 }}>
              <div style={{ fontSize: 11, color: MUTED, marginBottom: 4 }}>Worst Habit</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: TEXT }}>{review.worstHabit}</div>
            </div>
          </div>
          <div style={{ background: `${G}10`, border: `1px solid ${G}33`, borderRadius: 10, padding: 14 }}>
            <div
              style={{
                fontSize: 11,
                color: G,
                marginBottom: 4,
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.06em",
              }}
            >
              Recommendation
            </div>
            <div style={{ fontSize: 13, color: TEXT, lineHeight: 1.5 }}>{review.recommendation}</div>
          </div>
        </div>
      )}
    </div>
  );
}
