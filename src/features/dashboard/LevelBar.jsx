import { useTheme } from "../../context/ThemeContext";

export default function LevelBar({ xp, xpLog }) {
  const { SURFACE, BORDER, TEXT, MUTED, G, G2 } = useTheme();
  
  const level = Math.floor(xp / 1000) + 1;
  const xpIntoLevel = xp % 1000;
  const pct = Math.round((xpIntoLevel / 1000) * 100);

  return (
    <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 16, padding: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 10 }}>
        <div style={{ fontSize: 18, fontWeight: 800, color: TEXT }}>Level {level}</div>
        <div style={{ fontSize: 12, color: MUTED, fontVariantNumeric: "tabular-nums" }}>
          XP: {xpIntoLevel} / 1000
        </div>
      </div>
      <div style={{ height: 14, borderRadius: 7, background: `${G}15`, overflow: "hidden" }}>
        <div
          style={{
            height: "100%",
            width: `${pct}%`,
            borderRadius: 7,
            background: `linear-gradient(90deg,${G2},${G})`,
            transition: "width 0.6s ease",
          }}
        />
      </div>
      {xpLog?.length > 0 && (
        <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 6 }}>
          {xpLog.slice(0, 4).map((e, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
              <span style={{ color: MUTED }}>{e.label}</span>
              <span style={{ color: G, fontWeight: 700 }}>+{e.amount} XP</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
