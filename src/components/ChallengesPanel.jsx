import { useTheme } from "../context/ThemeContext";

const CHALLENGE_PRESETS = [
  { id: "workout-30", title: "30 Day Workout Challenge", target_days: 30, emoji: "💪" },
  { id: "no-sugar-21", title: "No Sugar Challenge",      target_days: 21, emoji: "🍬" },
  { id: "pushups-100", title: "100 Pushups Challenge",   target_days: 14, emoji: "🔥" },
];

export default function ChallengesPanel({ challenges, onStart, onDelete }) {
  const { SURFACE, SURFACE2, BORDER, TEXT, MUTED, G, G2 } = useTheme();

  return (
    <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 16, padding: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: MUTED, letterSpacing: "0.08em", textTransform: "uppercase" }}>
          Active Challenges
        </div>
      </div>

      {challenges.length === 0 && (
        <p style={{ color: MUTED, fontSize: 13, marginBottom: 18 }}>No active challenges. Start one below.</p>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 22 }}>
        {challenges.map((c) => {
          const pct = Math.min(100, Math.round((c.current_day / c.target_days) * 100));
          return (
            <div key={c.id} style={{ background: SURFACE2, borderRadius: 12, padding: 16, border: `1px solid ${BORDER}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <span style={{ fontWeight: 700, color: TEXT, fontSize: 14 }}>
                  {c.emoji} {c.title}
                </span>
                <button
                  onClick={() => onDelete(c.id)}
                  style={{ background: "none", border: "none", color: "#ef444499", cursor: "pointer", fontSize: 14 }}
                >
                  ✕
                </button>
              </div>
              <div style={{ fontSize: 12, color: MUTED, marginBottom: 8 }}>
                Day {c.current_day} / {c.target_days}
              </div>
              <div style={{ height: 8, background: `${G}10`, borderRadius: 4, overflow: "hidden" }}>
                <div
                  style={{
                    height: "100%",
                    width: `${pct}%`,
                    background: `linear-gradient(90deg,${G2},${G})`,
                    borderRadius: 4,
                    transition: "width 0.5s",
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div
        style={{
          fontSize: 13,
          fontWeight: 600,
          color: MUTED,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          marginBottom: 12,
        }}
      >
        Start a Challenge
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(180px,1fr))", gap: 10 }}>
        {CHALLENGE_PRESETS.map((p) => (
          <button
            key={p.id}
            onClick={() => onStart(p)}
            style={{
              background: SURFACE2,
              border: `1px solid ${BORDER}`,
              borderRadius: 12,
              padding: "16px 14px",
              textAlign: "left",
              cursor: "pointer",
              color: TEXT,
            }}
          >
            <div style={{ fontSize: 24, marginBottom: 8 }}>{p.emoji}</div>
            <div style={{ fontSize: 13, fontWeight: 700 }}>{p.title}</div>
            <div style={{ fontSize: 11, color: MUTED, marginTop: 4 }}>{p.target_days} days</div>
          </button>
        ))}
      </div>
    </div>
  );
}
