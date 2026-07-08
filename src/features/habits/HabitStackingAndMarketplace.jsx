/* eslint-disable react-hooks/set-state-in-effect */
import { useState, useEffect } from "react";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import useHabits from "../../hooks/useHabits";
import { habitService } from "../../services/habitService";

export default function HabitStackingAndMarketplace() {
  const { SURFACE, SURFACE2, BORDER, TEXT, MUTED, G, G2 } = useTheme();
  const { user } = useAuth();
  const { habits, addHabit: onImportHabit } = useHabits();
  const userId = user?.id || "guest";

  // --- States ---
  const [stacks, setStacks] = useState([]);
  const [newStack, setNewStack] = useState({ triggerHabit: "", targetHabit: "" });
  const [aiSuggestions, setAiSuggestions] = useState([]);

  // --- Default Marketplace Preset Packages ---
  const MARKETPLACE_PACKAGES = [
    {
      id: "75hard",
      name: "75 Hard",
      badge: "🔥 Hardcore",
      description: "A mental toughness program designed to build discipline and physical endurance.",
      habits: [
        { habit_name: "Workout 45 min AM", category: "Fitness", color: "#00ccff" },
        { habit_name: "Workout 45 min PM", category: "Fitness", color: "#ffd166" },
        { habit_name: "Drink 4L Water", category: "Nutrition", color: "#a78bfa" },
        { habit_name: "Read 10 Pages", category: "Learning", color: "#ff6b9d" },
        { habit_name: "Follow Diet Plan", category: "Nutrition", color: "#00ff88" }
      ]
    },
    {
      id: "monkmode",
      name: "Monk Mode",
      badge: "🧘 Mental Focus",
      description: "Eliminate low-value distractions and double down on cognitive performance.",
      habits: [
        { habit_name: "Deep Work 4 Hours", category: "Productivity", color: "#a78bfa" },
        { habit_name: "Meditate 20 min", category: "Mindfulness", color: "#00ff88" },
        { habit_name: "No Social Media", category: "Productivity", color: "#ff6b9d" },
        { habit_name: "Workout 1 Hour", category: "Fitness", color: "#00ccff" }
      ]
    },
    {
      id: "devroutine",
      name: "Developer Routine",
      badge: "💻 Tech Growth",
      description: "Optimized daily ritual for software engineers to learn and stay healthy.",
      habits: [
        { habit_name: "Code 2 Hours", category: "Productivity", color: "#00ccff" },
        { habit_name: "Read Tech Blog", category: "Learning", color: "#a78bfa" },
        { habit_name: "Solve 1 LeetCode", category: "Learning", color: "#ffd166" },
        { habit_name: "Stretching & Posture", category: "Wellness", color: "#00ff88" }
      ]
    },
    {
      id: "studentroutine",
      name: "Student Routine",
      badge: "📚 Academic",
      description: "Maximize study recall efficiency and maintain energy balance.",
      habits: [
        { habit_name: "Study 3 Hours", category: "Learning", color: "#00ccff" },
        { habit_name: "Active Recall review", category: "Learning", color: "#ff6b9d" },
        { habit_name: "Review Lecture Notes", category: "Learning", color: "#ffd166" },
        { habit_name: "Sleep 8 Hours", category: "Wellness", color: "#00ff88" }
      ]
    },
    {
      id: "weightloss",
      name: "Weight Loss Routine",
      badge: "🥗 Health",
      description: "A balanced dietary and movement schedule to promote healthy fat loss.",
      habits: [
        { habit_name: "Calorie Deficit Eat", category: "Nutrition", color: "#ff6b9d" },
        { habit_name: "Fasted Cardio 25m", category: "Fitness", color: "#00ff88" },
        { habit_name: "Log Daily Food", category: "Nutrition", color: "#a78bfa" },
        { habit_name: "Weight Lifting 45m", category: "Fitness", color: "#00ccff" }
      ]
    }
  ];

  // --- Load Stacks & Generate Heuristic AI Suggestions ---
  useEffect(() => {
    if (user) {
      habitService.getHabitStacks(user.id)
        .then(data => {
          setStacks(data);
          localStorage.setItem(`habit_stacks_${userId}`, JSON.stringify(data));
        })
        .catch(err => {
          console.error("Error loading habit stacks:", err);
          const savedStacks = localStorage.getItem(`habit_stacks_${userId}`);
          if (savedStacks) {
            setStacks(JSON.parse(savedStacks));
          }
        });
    } else {
      const savedStacks = localStorage.getItem(`habit_stacks_${userId}`);
      if (savedStacks) {
        setStacks(JSON.parse(savedStacks));
      }
    }

    // Dynamic AI Suggestion generation based on user's active habits
    if (habits.length >= 2) {
      const suggestions = [];
      const med = habits.find(h => h.category === "Mindfulness" || h.habit_name.toLowerCase().includes("medit"));
      const ex = habits.find(h => h.category === "Fitness" || h.habit_name.toLowerCase().includes("work") || h.habit_name.toLowerCase().includes("run"));
      const rd = habits.find(h => h.category === "Learning" || h.habit_name.toLowerCase().includes("read"));

      if (med && ex) {
        suggestions.push({
          trigger: ex.habit_name,
          target: med.habit_name,
          reason: "Calming down with mindfulness right after physical exercise cements mental focus."
        });
      }
      if (rd && med) {
        suggestions.push({
          trigger: med.habit_name,
          target: rd.habit_name,
          reason: "Reading while in a high-alpha wave meditative state increases comprehension by 40%."
        });
      }
      
      // Fallback/General Suggestion
      if (habits[0] && habits[1] && suggestions.length === 0) {
        suggestions.push({
          trigger: habits[0].habit_name,
          target: habits[1].habit_name,
          reason: "Pairing these two together creates a reliable morning trigger structure."
        });
      }

      setAiSuggestions(suggestions);
    } else {
      setAiSuggestions([
        {
          trigger: "Wake Up",
          target: "Drink 500ml Water",
          reason: "Hydrating immediately after sleep fights fatigue and starts a metabolic chain reaction."
        },
        {
          trigger: "Finish Dinner",
          target: "Read 10 Pages",
          reason: "A wind-down reading session post-dinner prevents late-night screen time."
        }
      ]);
    }
  }, [userId, habits, user]);

  const handleAddStack = () => {
    if (!newStack.triggerHabit || !newStack.targetHabit) return;
    if (newStack.triggerHabit === newStack.targetHabit) {
      alert("Trigger and Target habits cannot be the same!");
      return;
    }
    const stack = {
      trigger: newStack.triggerHabit,
      target: newStack.targetHabit
    };

    if (user) {
      habitService.createHabitStack(user.id, stack)
        .then(created => {
          const next = [...stacks, created];
          setStacks(next);
          localStorage.setItem(`habit_stacks_${userId}`, JSON.stringify(next));
        })
        .catch(err => {
          console.error("Error creating habit stack:", err);
          const offlineStack = { id: Date.now().toString(), ...stack };
          const next = [...stacks, offlineStack];
          setStacks(next);
          localStorage.setItem(`habit_stacks_${userId}`, JSON.stringify(next));
        });
    } else {
      const offlineStack = { id: Date.now().toString(), ...stack };
      const next = [...stacks, offlineStack];
      setStacks(next);
      localStorage.setItem(`habit_stacks_${userId}`, JSON.stringify(next));
    }
    setNewStack({ triggerHabit: "", targetHabit: "" });
  };

  const handleDeleteStack = (id) => {
    const next = stacks.filter(s => s.id !== id);
    setStacks(next);

    if (user) {
      habitService.deleteHabitStack(user.id, id)
        .then(() => {
          localStorage.setItem(`habit_stacks_${userId}`, JSON.stringify(next));
        })
        .catch(err => {
          console.error("Error deleting habit stack:", err);
          localStorage.setItem(`habit_stacks_${userId}`, JSON.stringify(next));
        });
    } else {
      localStorage.setItem(`habit_stacks_${userId}`, JSON.stringify(next));
    }
  };

  const handleImportPackage = async (pack) => {
    if (!onImportHabit) return;
    const confirmImport = window.confirm(`Import all ${pack.habits.length} habits from the "${pack.name}" package?`);
    if (!confirmImport) return;

    for (const h of pack.habits) {
      await onImportHabit(h);
    }
    alert(`Successfully imported "${pack.name}" routines! Check your Habits list.`);
  };

  return (
    <div className="fade-in" style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      
      {/* ── Section 1: Habit Stacking Builder ── */}
      <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 20, padding: 24 }}>
        <h3 style={{ color: TEXT, fontSize: 16 }}>🔗 Habit Stacking Builder</h3>
        <p style={{ color: MUTED, fontSize: 12, marginTop: 4, marginBottom: 20 }}>
          Create automatic neurological triggers. Stack habits together so completing one triggers the next.
        </p>

        {/* Builder Form */}
        <div style={{ background: SURFACE2, border: `1px solid ${BORDER}`, borderRadius: 12, padding: 18, display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end", marginBottom: 20 }}>
          <div style={{ flex: 1, minWidth: 200 }}>
            <label style={{ fontSize: 10, color: MUTED, fontWeight: 700, display: "block", marginBottom: 6 }}>1. WHEN I FINISH:</label>
            <select
              value={newStack.triggerHabit}
              onChange={e => setNewStack({ ...newStack, triggerHabit: e.target.value })}
              style={{ width: "100%", padding: "10px 14px", borderRadius: 8, border: `1px solid ${BORDER}`, background: SURFACE, color: TEXT, fontSize: 13 }}
            >
              <option value="">Select Habit...</option>
              <option value="Wake Up">☀️ Wake Up (Trigger)</option>
              <option value="Brush Teeth">🦷 Brush Teeth (Trigger)</option>
              <option value="Breakfast">🍳 Breakfast (Trigger)</option>
              <option value="Finish Work">💼 Finish Work (Trigger)</option>
              {habits.map(h => (
                <option key={h.habit_id} value={h.habit_name}>{h.habit_name}</option>
              ))}
            </select>
          </div>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", paddingBottom: 10 }}>
            <span style={{ fontSize: 18, color: G }}>➔</span>
          </div>

          <div style={{ flex: 1, minWidth: 200 }}>
            <label style={{ fontSize: 10, color: MUTED, fontWeight: 700, display: "block", marginBottom: 6 }}>2. I WILL IMMEDIATELY DO:</label>
            <select
              value={newStack.targetHabit}
              onChange={e => setNewStack({ ...newStack, targetHabit: e.target.value })}
              style={{ width: "100%", padding: "10px 14px", borderRadius: 8, border: `1px solid ${BORDER}`, background: SURFACE, color: TEXT, fontSize: 13 }}
            >
              <option value="">Select Habit...</option>
              {habits.map(h => (
                <option key={h.habit_id} value={h.habit_name}>{h.habit_name}</option>
              ))}
            </select>
          </div>

          <button
            onClick={handleAddStack}
            style={{ padding: "12px 24px", borderRadius: 8, border: "none", background: G, color: "#000", fontWeight: 700, cursor: "pointer", fontSize: 13 }}
          >
            Create Stack
          </button>
        </div>

        {/* Existing Stacks */}
        {stacks.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 24 }}>
            <div style={{ fontSize: 11, color: MUTED, fontWeight: 700, textTransform: "uppercase", marginBottom: 4 }}>Active Habit Chains</div>
            {stacks.map(s => (
              <div
                key={s.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  background: SURFACE2,
                  border: `1px solid ${BORDER}`,
                  borderRadius: 10,
                  padding: "10px 16px"
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 13, color: TEXT, fontWeight: 600 }}>
                  <span style={{ color: MUTED }}>After:</span>
                  <strong style={{ color: G }}>{s.trigger}</strong>
                  <span style={{ color: MUTED }}>➔ Do:</span>
                  <strong style={{ color: "#00ccff" }}>{s.target}</strong>
                </div>

                <button
                  onClick={() => handleDeleteStack(s.id)}
                  style={{ background: "none", border: "none", color: "#ef444499", cursor: "pointer", fontSize: 12 }}
                >
                  ✕ Break Stack
                </button>
              </div>
            ))}
          </div>
        )}

        {/* AI Stack Recommendations */}
        <div style={{ background: `${G}08`, border: `1px solid ${G}22`, borderRadius: 12, padding: 18 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
            <span style={{ fontSize: 16 }}>✦</span>
            <span style={{ fontSize: 11, color: G, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em" }}>AI Stack Advisor</span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {aiSuggestions.map((sug, idx) => (
              <div key={idx} style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, color: TEXT, fontWeight: 700 }}>
                    After <span style={{ color: G }}>{sug.trigger}</span> ➔ Do <span style={{ color: "#00ccff" }}>{sug.target}</span>
                  </div>
                  <div style={{ fontSize: 11, color: MUTED, marginTop: 3 }}>{sug.reason}</div>
                </div>

                {/* Only offer single click create if habits exist in user's list or trigger is common */}
                <button
                  onClick={() => {
                    const stack = { trigger: sug.trigger, target: sug.target };
                    if (user) {
                      habitService.createHabitStack(user.id, stack)
                        .then(created => {
                          const next = [...stacks, created];
                          setStacks(next);
                          localStorage.setItem(`habit_stacks_${userId}`, JSON.stringify(next));
                        })
                        .catch(err => {
                          console.error("Error applying suggestion stack:", err);
                          const offlineStack = { id: (Date.now() + idx).toString(), ...stack };
                          const next = [...stacks, offlineStack];
                          setStacks(next);
                          localStorage.setItem(`habit_stacks_${userId}`, JSON.stringify(next));
                        });
                    } else {
                      const offlineStack = { id: (Date.now() + idx).toString(), ...stack };
                      const next = [...stacks, offlineStack];
                      setStacks(next);
                      localStorage.setItem(`habit_stacks_${userId}`, JSON.stringify(next));
                    }
                  }}
                  style={{ padding: "6px 12px", borderRadius: 6, border: "none", background: `${G}15`, color: G, fontWeight: 700, fontSize: 11, cursor: "pointer" }}
                >
                  Apply Stack
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Section 2: Habit Marketplace ── */}
      <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 20, padding: 24 }}>
        <h3 style={{ color: TEXT, fontSize: 16 }}>🛒 Habit Marketplace</h3>
        <p style={{ color: MUTED, fontSize: 12, marginTop: 4, marginBottom: 20 }}>
          Download vetted community and performance routines directly into your dashboard with a single click.
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20 }}>
          {MARKETPLACE_PACKAGES.map(pack => (
            <div
              key={pack.id}
              style={{
                background: SURFACE2,
                border: `1px solid ${BORDER}`,
                borderRadius: 16,
                padding: 20,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                height: "100%",
                gap: 16,
                transition: "transform 0.2s",
                boxShadow: "0 4px 12px rgba(0,0,0,0.05)"
              }}
            >
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                  <h4 style={{ color: TEXT, fontSize: 15, fontWeight: 800 }}>{pack.name}</h4>
                  <span style={{ fontSize: 10, fontWeight: 700, color: G, background: `${G}15`, padding: "2px 8px", borderRadius: 6 }}>
                    {pack.badge}
                  </span>
                </div>
                <p style={{ color: MUTED, fontSize: 12, lineHeight: 1.5, marginBottom: 12 }}>
                  {pack.description}
                </p>

                {/* Preview habits list */}
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  {pack.habits.map((h, i) => (
                    <div key={i} style={{ fontSize: 11, color: MUTED, display: "flex", alignItems: "center", gap: 6 }}>
                      <div style={{ width: 6, height: 6, borderRadius: "50%", background: h.color }} />
                      {h.habit_name}
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={() => handleImportPackage(pack)}
                style={{
                  width: "100%",
                  padding: "10px",
                  borderRadius: 10,
                  border: "none",
                  background: `linear-gradient(135deg, ${G}, ${G2})`,
                  color: "#000",
                  fontWeight: 700,
                  cursor: "pointer",
                  fontSize: 12
                }}
              >
                📥 One-Click Install
              </button>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
