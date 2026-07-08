import { useState } from "react";
import { useTheme } from "../context/ThemeContext";
import Modal from "./Modal";

export default function HabitDetails({ habit, tracking, notes, onSaveNote, onClose }) {
  const { SURFACE2, BORDER, TEXT, MUTED } = useTheme();
  const [noteText, setNoteText] = useState(notes?.[habit.habit_id] || "");

  const logs = tracking.filter((t) => String(t.habit_id) === String(habit.habit_id));
  const completed = logs.filter((t) => t.completed).length;
  const completionRate = logs.length ? Math.round((completed / logs.length) * 100) : 0;

  let currentStreak = 0;
  const sorted = [...logs].sort((a, b) => new Date(b.date) - new Date(a.date));
  for (let item of sorted) {
    if (item.completed) currentStreak++;
    else break;
  }

  return (
    <Modal onClose={onClose}>
      <div style={{ maxHeight: "80vh", overflow: "auto" }}>
        <h2 style={{ color: TEXT, marginBottom: 20 }}>{habit.habit_name}</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
          <div style={{ background: SURFACE2, padding: 15, borderRadius: 12 }}>
            🔥<h3 style={{ color: TEXT }}>{currentStreak} Days</h3>
            <small style={{ color: MUTED }}>Current Streak</small>
          </div>
          <div style={{ background: SURFACE2, padding: 15, borderRadius: 12 }}>
            📈<h3 style={{ color: TEXT }}>{completionRate}%</h3>
            <small style={{ color: MUTED }}>Completion</small>
          </div>
          <div style={{ background: SURFACE2, padding: 15, borderRadius: 12 }}>
            🏆<h3 style={{ color: TEXT }}>{completed}</h3>
            <small style={{ color: MUTED }}>Total Done</small>
          </div>
        </div>

        <h3 style={{ marginTop: 25, color: TEXT }}>Notes</h3>
        <textarea
          placeholder={"Example:\nToday I did chest and triceps workout..."}
          value={noteText}
          onChange={(e) => setNoteText(e.target.value)}
          style={{
            width: "100%",
            height: 100,
            marginTop: 10,
            padding: 12,
            borderRadius: 10,
            background: SURFACE2,
            border: `1px solid ${BORDER}`,
            color: TEXT,
            resize: "none",
            fontFamily: "inherit",
          }}
        />

        <button
          onClick={() => {
            onSaveNote(habit.habit_id, noteText);
            onClose();
          }}
          style={{
            marginTop: 20,
            width: "100%",
            padding: 12,
            borderRadius: 10,
            border: "none",
            background: "#00ff88",
            cursor: "pointer",
            fontWeight: 700,
            color: "#000",
          }}
        >
          Save & Close
        </button>
      </div>
    </Modal>
  );
}
