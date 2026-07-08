import { useTheme } from "../context/ThemeContext";
import Modal from "./Modal";

const HABIT_TEMPLATES = [
  {
    id: "fitness-starter",
    name: "Fitness Starter Pack",
    emoji: "🏋️",
    habits: [
      { habit_name: "Workout", category: "Fitness", color: "#00ccff" },
      { habit_name: "Protein", category: "Nutrition", color: "#a78bfa" },
      { habit_name: "Water 3L", category: "Wellness", color: "#ffd166" },
      { habit_name: "Stretching", category: "Fitness", color: "#00ff88" },
    ],
  },
  {
    id: "mindfulness-pack",
    name: "Mindfulness Pack",
    emoji: "🧘",
    habits: [
      { habit_name: "Meditate 10 min", category: "Mindfulness", color: "#00ff88" },
      { habit_name: "Gratitude Journal", category: "Mindfulness", color: "#a78bfa" },
      { habit_name: "Digital Sunset", category: "Wellness", color: "#ffd166" },
    ],
  },
  {
    id: "deep-work-pack",
    name: "Deep Work Pack",
    emoji: "📚",
    habits: [
      { habit_name: "Read 20 pages", category: "Learning", color: "#ff6b9d" },
      { habit_name: "No Phone 1hr AM", category: "Productivity", color: "#00ccff" },
      { habit_name: "Plan Tomorrow", category: "Productivity", color: "#a78bfa" },
    ],
  },
];

export default function TemplatesModal({ onImport, onClose }) {
  const { SURFACE2, BORDER, TEXT, MUTED, G, G2 } = useTheme();

  return (
    <Modal onClose={onClose}>
      <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 18, color: TEXT }}>Habit Templates</h2>
      <div style={{ display: "flex", flexDirection: "column", gap: 12, maxHeight: "70vh", overflowY: "auto" }}>
        {HABIT_TEMPLATES.map((t) => (
          <div key={t.id} style={{ background: SURFACE2, border: `1px solid ${BORDER}`, borderRadius: 12, padding: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              <span style={{ fontSize: 22 }}>{t.emoji}</span>
              <span style={{ fontWeight: 700, color: TEXT }}>{t.name}</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 4, marginBottom: 12 }}>
              {t.habits.map((h) => (
                <div key={h.habit_name} style={{ fontSize: 12, color: MUTED }}>
                  ☑ {h.habit_name}
                </div>
              ))}
            </div>
            <button
              onClick={() => onImport(t)}
              style={{
                width: "100%",
                padding: "8px",
                borderRadius: 8,
                border: "none",
                background: `linear-gradient(135deg,${G},${G2})`,
                color: "#000",
                fontWeight: 700,
                cursor: "pointer",
                fontSize: 12,
              }}
            >
              Import Pack
            </button>
          </div>
        ))}
      </div>
    </Modal>
  );
}
