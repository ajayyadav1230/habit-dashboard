import { useTheme } from "../context/ThemeContext";

export default function DailyJournal({ journal, setJournal, onSave }) {
  const { SURFACE, SURFACE2, BORDER, TEXT, MUTED, G } = useTheme();
  const moods = ["😊", "😐", "😔", "😎"];

  return (
    <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 16, padding: 24 }}>
      <h2 style={{ color: TEXT }}>📝 Today's Reflection</h2>
      <p style={{ color: MUTED, marginTop: 10 }}>Mood</p>
      <div style={{ fontSize: 30, margin: "10px 0", display: "flex", gap: 10 }}>
        {moods.map((m) => (
          <button
            key={m}
            onClick={() => setJournal({ ...journal, mood: m })}
            style={{
              background: journal.mood === m ? `${G}20` : "transparent",
              border: journal.mood === m ? `1px solid ${G}` : "1px solid transparent",
              borderRadius: 10,
              padding: "4px 8px",
              cursor: "pointer",
              fontSize: 28,
            }}
          >
            {m}
          </button>
        ))}
      </div>
      <textarea
        placeholder="What went well?"
        value={journal.wentWell}
        onChange={(e) => setJournal({ ...journal, wentWell: e.target.value })}
        style={{
          width: "100%",
          height: 80,
          marginTop: 15,
          padding: 12,
          borderRadius: 10,
          background: SURFACE2,
          border: `1px solid ${BORDER}`,
          color: TEXT,
          fontFamily: "inherit",
          resize: "none",
        }}
      />
      <textarea
        placeholder="What could improve?"
        value={journal.improve}
        onChange={(e) => setJournal({ ...journal, improve: e.target.value })}
        style={{
          width: "100%",
          height: 80,
          marginTop: 15,
          padding: 12,
          borderRadius: 10,
          background: SURFACE2,
          border: `1px solid ${BORDER}`,
          color: TEXT,
          fontFamily: "inherit",
          resize: "none",
        }}
      />
      <button
        onClick={onSave}
        style={{
          marginTop: 15,
          padding: "10px 20px",
          borderRadius: 10,
          border: "none",
          background: G,
          fontWeight: 700,
          cursor: "pointer",
          color: "#000",
        }}
      >
        Save Reflection
      </button>
    </div>
  );
}
