import { useState } from "react";
import { useTheme } from "../../context/ThemeContext";
import { useUser } from "../../context/UserContext";
import { useAuth } from "../../context/AuthContext";
import { userService } from "../../services/userService";
import useHabits from "../../hooks/useHabits";
import HabitGrid from "../dashboard/HabitGrid";
import RoutineBuilder from "./RoutineBuilder";
import HabitStackingAndMarketplace from "./HabitStackingAndMarketplace";

import Modal from "../../components/common/Modal";
import TemplatesModal from "../../components/TemplatesModal";
import HabitDetails from "../../components/HabitDetails";

const CATEGORIES = ["All", "Fitness", "Productivity", "Learning", "Wellness", "Nutrition", "Relationships", "Custom"];

export default function HabitList() {
  const { SURFACE, SURFACE2, BORDER, TEXT, MUTED, G } = useTheme();
  const {
    habits,
    tracking,
    addHabit,
    deleteHabit,
    toggleTracking
  } = useHabits();

  const [habitsSubTab, setHabitsSubTab] = useState("track");
  const [filter, setFilter] = useState("All");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [selectedHabit, setSelectedHabit] = useState(null);
  const [habitToDelete, setHabitToDelete] = useState(null);

  const [newHabit, setNewHabit] = useState({
    habit_name: "",
    category: "Fitness",
    target_frequency: "daily",
    color: "#00ff88",
  });

  const filteredHabits = filter === "All" ? habits : habits.filter(h => h.category === filter);

  const handleAddHabitSubmit = async () => {
    if (!newHabit.habit_name.trim()) return;
    await addHabit(newHabit);
    setNewHabit({ habit_name: "", category: "Fitness", target_frequency: "daily", color: "#00ff88" });
    setShowAddModal(false);
  };

  const handleImportTemplate = async (templateList) => {
    for (const h of templateList) {
      await addHabit({
        habit_name: h.habit_name,
        category: h.category,
        target_frequency: "daily",
        color: h.color
      });
    }
    setShowTemplates(false);
  };

  return (
    <div className="fade-in" style={{ display: "flex", flexDirection: "column", gap: 20, paddingBottom: 60 }}>
      {/* Sub tabs */}
      <div style={{ display: "flex", gap: 12, borderBottom: `1px solid ${BORDER}44`, paddingBottom: 12 }}>
        {[
          { id: "track", label: "✅ Log & Track" },
          { id: "routines", label: "🔄 Morning & Night Routines" },
          { id: "stacking", label: "🔗 Stacking & Marketplace" },
          { id: "nfc", label: "🔌 Physical NFC Station" },
        ].map(st => (
          <button
            key={st.id}
            onClick={() => setHabitsSubTab(st.id)}
            style={{
              padding: "8px 16px",
              borderRadius: 8,
              border: "none",
              background: habitsSubTab === st.id ? `${G}15` : "transparent",
              color: habitsSubTab === st.id ? G : MUTED,
              fontWeight: 700,
              fontSize: 13,
              cursor: "pointer",
              transition: "all 0.2s"
            }}
          >
            {st.label}
          </button>
        ))}
      </div>

      {habitsSubTab === "track" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {/* Action Bar */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {CATEGORIES.map(c => (
                <button
                  key={c}
                  className="habit-filter"
                  onClick={() => setFilter(c)}
                  style={{
                    padding: "6px 14px",
                    borderRadius: 8,
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: "pointer",
                    border: `1px solid ${filter === c ? G : BORDER}`,
                    background: filter === c ? `${G}20` : "transparent",
                    color: filter === c ? G : MUTED,
                    transition: "all 0.15s"
                  }}
                >
                  {c}
                </button>
              ))}
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button
                onClick={() => setShowTemplates(true)}
                style={{
                  padding: "8px 14px",
                  borderRadius: 8,
                  border: `1px solid ${BORDER}`,
                  background: SURFACE,
                  color: TEXT,
                  cursor: "pointer",
                  fontSize: 12,
                  fontWeight: 600
                }}
              >
                📚 Choose Templates
              </button>
              <button
                onClick={() => setShowAddModal(true)}
                style={{
                  padding: "8px 14px",
                  borderRadius: 8,
                  border: "none",
                  background: G,
                  color: "#000",
                  cursor: "pointer",
                  fontSize: 12,
                  fontWeight: 700
                }}
              >
                + Custom Habit
              </button>
            </div>
          </div>

          {/* Habit List */}
          <div className="dashboard-card" style={{ background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 16, overflow: "hidden" }}>
            <div style={{ padding: "16px 20px", borderBottom: `1px solid ${BORDER}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: MUTED, letterSpacing: "0.08em", textTransform: "uppercase" }}>
                Habit List ({filteredHabits.length})
              </span>
            </div>
            {filteredHabits.length === 0 ? (
              <p style={{ color: MUTED, fontSize: 13, textAlign: "center", padding: "40px 0" }}>No habits found in this category.</p>
            ) : (
              filteredHabits.map((h, i) => {
                const rows = tracking.filter(t => String(t.habit_id) === String(h.habit_id));
                const rate = rows.length ? Math.round(rows.filter(t => t.completed).length / rows.length * 100) : 0;
                return (
                  <div
                    key={h.habit_id}
                    onClick={() => setSelectedHabit(h)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 16,
                      padding: "14px 20px",
                      borderBottom: i < filteredHabits.length - 1 ? `1px solid ${BORDER}44` : "none",
                      cursor: "pointer"
                    }}
                  >
                    <div style={{ width: 10, height: 10, borderRadius: "50%", background: h.color, flexShrink: 0 }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 2 }}>{h.habit_name}</div>
                      <div style={{ fontSize: 11, color: MUTED }}>{h.category} · {h.target_frequency}</div>
                    </div>
                    <div style={{ width: 100, textAlign: "right" }}>
                      <div style={{ fontSize: 18, fontWeight: 800, color: rate > 79 ? G : rate > 49 ? "#ffd166" : "#ef4444", fontVariantNumeric: "tabular-nums" }}>{rate}%</div>
                      <div style={{ height: 3, borderRadius: 2, background: SURFACE2, marginTop: 4 }}>
                        <div style={{ height: "100%", borderRadius: 2, width: `${rate}%`, background: rate > 79 ? G : rate > 49 ? "#ffd166" : "#ef4444", transition: "width 0.5s" }} />
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setHabitToDelete(h.habit_id);
                      }}
                      style={{
                        background: "none",
                        border: "none",
                        color: "#ef444455",
                        cursor: "pointer",
                        fontSize: 16,
                        padding: "4px 8px"
                      }}
                    >
                      ✕
                    </button>
                  </div>
                );
              })
            )}
          </div>

          {/* Completion Grid Matrix heatmap */}
          <div className="dashboard-card" style={{ background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 16, padding: 24 }}>
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 16, color: MUTED, letterSpacing: "0.08em", textTransform: "uppercase" }}>
              Completion Matrix — Last 28 Days
            </div>
            <HabitGrid habits={filteredHabits} tracking={tracking} onToggle={toggleTracking} />
          </div>
        </div>
      )}

      {habitsSubTab === "routines" && (
        <RoutineBuilder selectedDate={new Date()} />
      )}

      {habitsSubTab === "stacking" && (
        <HabitStackingAndMarketplace habits={habits} onImportHabit={addHabit} />
      )}

      {/* Templates Modal */}
      {showTemplates && (
        <TemplatesModal onImport={handleImportTemplate} onClose={() => setShowTemplates(false)} />
      )}

      {/* Habit Details Modal */}
      {selectedHabit && (
        <HabitDetails habit={selectedHabit} tracking={tracking} onClose={() => setSelectedHabit(null)} />
      )}

      {/* Delete Confirmation Modal */}
      {habitToDelete && (
        <Modal onClose={() => setHabitToDelete(null)}>
          <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 20, color: TEXT }}>Delete Habit</h2>
          <p style={{ color: MUTED, marginBottom: 20 }}>Are you sure you want to delete this habit? This will remove all historic logs.</p>
          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={() => setHabitToDelete(null)} style={{ flex: 1, padding: 11, borderRadius: 10, border: `1px solid ${BORDER}`, background: "transparent", color: MUTED, cursor: "pointer" }}>Cancel</button>
            <button onClick={() => { deleteHabit(habitToDelete); setHabitToDelete(null); }} style={{ flex: 1, padding: 11, borderRadius: 10, border: "none", background: "#ef4444", color: "#fff", cursor: "pointer", fontWeight: 700 }}>Delete</button>
          </div>
        </Modal>
      )}

      {/* Add Custom Habit Modal */}
      {showAddModal && (
        <Modal onClose={() => setShowAddModal(false)}>
          <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 20, color: TEXT }}>Add New Habit</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div>
              <label style={{ fontSize: 11, color: MUTED, fontWeight: 600, display: "block", marginBottom: 6 }}>Habit Name</label>
              <input
                value={newHabit.habit_name}
                onChange={e => setNewHabit(p => ({ ...p, habit_name: e.target.value }))}
                placeholder="e.g. Morning Jog"
                style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT, fontSize: 14, outline: "none" }}
              />
            </div>
            <div>
              <label style={{ fontSize: 11, color: MUTED, fontWeight: 600, display: "block", marginBottom: 6 }}>Category</label>
              <select
                value={newHabit.category}
                onChange={e => setNewHabit(p => ({ ...p, category: e.target.value }))}
                style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT, fontSize: 14, outline: "none" }}
              >
                {CATEGORIES.filter(c => c !== "All").map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: 11, color: MUTED, fontWeight: 600, display: "block", marginBottom: 6 }}>Color Accent</label>
              <div style={{ display: "flex", gap: 10 }}>
                {[G, "#00ccff", "#ff6b9d", "#ffd166", "#a78bfa", "#f97316"].map(c => (
                  <button
                    key={c}
                    onClick={() => setNewHabit(p => ({ ...p, color: c }))}
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: "50%",
                      background: c,
                      border: newHabit.color === c ? `3px solid ${TEXT}` : "3px solid transparent",
                      cursor: "pointer"
                    }}
                  />
                ))}
              </div>
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
              <button onClick={() => setShowAddModal(false)} style={{ flex: 1, padding: 11, borderRadius: 10, border: `1px solid ${BORDER}`, background: "transparent", color: MUTED, cursor: "pointer" }}>Cancel</button>
              <button onClick={handleAddHabitSubmit} style={{ flex: 2, padding: 11, borderRadius: 10, border: "none", background: G, color: "#000", cursor: "pointer", fontWeight: 700 }}>Add Habit</button>
            </div>
          </div>
        </Modal>
      )}

      {habitsSubTab === "nfc" && (
        <NfcStation />
      )}
    </div>
  );
}

function NfcStation() {
  const { SURFACE, SURFACE2, BORDER, TEXT, MUTED, G } = useTheme();
  const { awardXp, triggerToast } = useUser();
  const { user } = useAuth();
  const userId = user?.id;
  const [nfcSupported] = useState(() => "NDEFReader" in window);
  const [status, setStatus] = useState("Idle. Ready to scan physical NFC tag.");
  const [scanning, setScanning] = useState(false);

  const startNfcScan = async () => {
    if (!nfcSupported) return;
    try {
      setScanning(true);
      setStatus("Awaiting device contact... Hold physical NFC tag near back of phone.");
      const reader = new window.NDEFReader();
      await reader.scan();
      reader.addEventListener("reading", ({ message }) => {
        for (const record of message.records) {
          const textDecoder = new TextDecoder();
          const tagData = textDecoder.decode(record.data);
          handleNfcAction(tagData);
        }
      });
    } catch (err) {
      console.error("NFC Scan Error:", err);
      setStatus(`Scanning failed: ${err.message || err}`);
      setScanning(false);
    }
  };

  const handleNfcAction = async (data) => {
    const action = String(data).trim().toLowerCase();
    let msgText;
    if (action.includes("water")) {
      const todayStr = new Date().toISOString().split("T")[0];
      if (userId) {
        try {
          const currentCups = await userService.getWaterCups(userId, todayStr);
          const nextCups = currentCups + 1;
          await userService.saveWaterCups(userId, todayStr, nextCups);
          localStorage.setItem(`water_${userId}`, String(nextCups));
        } catch (err) {
          console.error("Error logging water via NFC:", err);
          const waterVal = parseInt(localStorage.getItem(`water_${userId}`) || "0") + 1;
          localStorage.setItem(`water_${userId}`, String(waterVal));
        }
      } else {
        const waterVal = parseInt(localStorage.getItem("water_guest") || "0") + 1;
        localStorage.setItem("water_guest", String(waterVal));
      }
      msgText = "Logged 1 cup (250ml) Hydration!";
    } else if (action.includes("focus")) {
      msgText = "Starting 25-minute Deep Work focus timer!";
    } else if (action.includes("gym")) {
      msgText = "Checked off Daily Workout Log!";
    } else {
      msgText = `NFC Tag payload detected: "${action}"`;
    }

    awardXp(15, `NFC Tap: ${action}`);
    triggerToast(`📲 NFC Tap Detected: ${msgText} +15 XP`);
    setStatus(`Successfully processed NFC command: "${action}"`);
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1.2fr", gap: 24 }}>
      <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 16, padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
        <h3 style={{ color: TEXT, fontSize: 16, fontWeight: 900 }}>🔌 Physical NFC Station</h3>
        <p style={{ color: MUTED, fontSize: 13, lineHeight: 1.5 }}>
          Bridge your physical space with your digital productivity dashboard. Write custom command strings onto physical NTAG213/215 stickers and tap them against your device to check off items automatically.
        </p>

        <div style={{ padding: 14, background: SURFACE2, borderRadius: 12, border: `1px solid ${BORDER}66` }}>
          <strong style={{ fontSize: 11, color: MUTED, textTransform: "uppercase", letterSpacing: "0.08em", display: "block", marginBottom: 6 }}>Hardware Status</strong>
          <span style={{ fontSize: 13, fontWeight: 700, color: nfcSupported ? G : "#ef4444" }}>
            {nfcSupported ? "🟢 Web NFC Supported" : "🔴 Web NFC Unsupported in current browser"}
          </span>
        </div>

        {nfcSupported && (
          <button
            onClick={startNfcScan}
            disabled={scanning}
            style={{
              padding: "12px",
              borderRadius: 12,
              border: "none",
              background: `linear-gradient(135deg, ${G}, ${G}cc)`,
              color: "#000",
              fontWeight: 800,
              fontSize: 13,
              cursor: "pointer"
            }}
          >
            {scanning ? "🔍 Listening for Tags..." : "Activate NFC Reader"}
          </button>
        )}
      </div>

      <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 16, padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
        <h3 style={{ color: TEXT, fontSize: 16, fontWeight: 900 }}>🛠️ Developer Simulator Console</h3>
        <p style={{ color: MUTED, fontSize: 13, lineHeight: 1.5 }}>
          No physical NFC stickers on hand? Test the hardware tap triggers directly using these mock simulator controllers:
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <button
            onClick={() => handleNfcAction("log:water")}
            style={{ padding: "12px 16px", borderRadius: 12, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT, textAlign: "left", cursor: "pointer", fontSize: 13, fontWeight: 700 }}
          >
            🥤 Mock NFC Tag: Drink 250ml Water
          </button>
          <button
            onClick={() => handleNfcAction("log:gym")}
            style={{ padding: "12px 16px", borderRadius: 12, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT, textAlign: "left", cursor: "pointer", fontSize: 13, fontWeight: 700 }}
          >
            🏋️ Mock NFC Tag: Log Daily Workout
          </button>
          <button
            onClick={() => handleNfcAction("log:focus")}
            style={{ padding: "12px 16px", borderRadius: 12, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT, textAlign: "left", cursor: "pointer", fontSize: 13, fontWeight: 700 }}
          >
            🎯 Mock NFC Tag: Trigger Focus Mode
          </button>
        </div>

        <div style={{ borderTop: `1px solid ${BORDER}44`, paddingTop: 14 }}>
          <span style={{ fontSize: 11, color: MUTED, display: "block", marginBottom: 4, fontWeight: 700 }}>Console Log</span>
          <p style={{ fontFamily: "monospace", fontSize: 11, color: G, background: "#000", padding: "10px 14px", borderRadius: 8, margin: 0 }}>
            {status}
          </p>
        </div>
      </div>
    </div>
  );
}
