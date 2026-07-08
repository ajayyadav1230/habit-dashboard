import { useTheme } from "../context/ThemeContext";

export default function StreakFreezeCard({ streak, freezes, onUseFreeze }) {
  const { SURFACE, BORDER, TEXT, MUTED } = useTheme();

  return (
    <div
      style={{
        background: SURFACE,
        border: `1px solid ${BORDER}`,
        borderRadius: 16,
        padding: 24,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 16,
        flexWrap: "wrap",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ fontSize: 32 }}>🔥</div>
        <div>
          <div style={{ fontSize: 11, color: MUTED, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase" }}>
            Streak
          </div>
          <div style={{ fontSize: 22, fontWeight: 800, color: TEXT }}>{streak} days</div>
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ fontSize: 32 }}>🧊</div>
        <div>
          <div style={{ fontSize: 11, color: MUTED, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase" }}>
            Streak Freezes
          </div>
          <div style={{ fontSize: 22, fontWeight: 800, color: "#5ad9ff" }}>{freezes} available</div>
        </div>
      </div>
      <button
        onClick={onUseFreeze}
        disabled={freezes <= 0}
        style={{
          padding: "10px 18px",
          borderRadius: 10,
          border: `1px solid #5ad9ff44`,
          background: freezes > 0 ? "#5ad9ff15" : "transparent",
          color: freezes > 0 ? "#5ad9ff" : MUTED,
          cursor: freezes > 0 ? "pointer" : "not-allowed",
          fontWeight: 700,
          fontSize: 13,
        }}
      >
        Use Freeze — Protect Today
      </button>
    </div>
  );
}
