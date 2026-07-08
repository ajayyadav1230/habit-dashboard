import { useTheme } from "../context/ThemeContext";

export default function FriendsPanel({ friends }) {
  const { SURFACE, SURFACE2, BORDER, TEXT, MUTED, G } = useTheme();
  const sorted = [...friends].sort((a, b) => b.streak - a.streak);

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
        Friends Leaderboard
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {sorted.map((f, i) => (
          <div
            key={f.name}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "10px 14px",
              borderRadius: 10,
              background: SURFACE2,
              border: `1px solid ${BORDER}`,
            }}
          >
            <span style={{ width: 20, fontSize: 13, fontWeight: 700, color: MUTED }}>{i + 1}</span>
            <div
              style={{
                width: 30,
                height: 30,
                borderRadius: "50%",
                background: `linear-gradient(135deg,${G},#00ccff)`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 13,
                fontWeight: 700,
                color: "#000",
              }}
            >
              {f.name.charAt(0)}
            </div>
            <span style={{ flex: 1, fontSize: 14, color: TEXT, fontWeight: 600 }}>{f.name}</span>
            <span style={{ fontSize: 14, fontWeight: 700, color: G }}>🔥 {f.streak}</span>
          </div>
        ))}
      </div>
      <p style={{ marginTop: 14, fontSize: 11, color: MUTED }}>Demo data — connect friends to see live streaks.</p>
    </div>
  );
}
