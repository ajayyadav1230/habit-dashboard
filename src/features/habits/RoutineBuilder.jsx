/* eslint-disable react-hooks/set-state-in-effect */
import { useState, useEffect, useRef } from "react";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { useUser } from "../../context/UserContext";
import { userService } from "../../services/userService";
import { habitService } from "../../services/habitService";

import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import Modal from "../../components/common/Modal";

// --- Built-in Routines Library Templates ---
const ROUTINE_TEMPLATES = [
  {
    id: "life-system",
    name: "Complete Life System",
    category: "Popular",
    description: "Your daily operating system to balance mental, physical, and career habits.",
    difficulty: "Intermediate",
    duration: 60,
    premium: false,
    xp_reward: 100,
    steps: ["Wake up early", "Drink water", "Meditation", "Exercise", "Plan day", "Deep work", "Healthy meal", "Walk", "Journal", "Plan tomorrow", "Sleep"]
  },
  {
    id: "30-day-discipline",
    name: "30 Day Discipline",
    category: "Popular",
    description: "High-intensity habit control focusing on mental toughness and reading.",
    difficulty: "Advanced",
    duration: 90,
    premium: false,
    xp_reward: 150,
    steps: ["Wake early", "Workout", "Read 15 pages", "No junk food", "Track habits", "Evening reflection"]
  },
  {
    id: "5am-reset",
    name: "5 AM Reset",
    category: "Morning",
    description: "Optimize your brain chemistry before the world wakes up.",
    difficulty: "Intermediate",
    duration: 45,
    premium: false,
    xp_reward: 50,
    steps: ["Wake up", "Drink water", "Cold shower", "Meditation", "Morning exercise", "Daily planning"]
  },
  {
    id: "minimal-morning",
    name: "Minimal Morning",
    category: "Morning",
    description: "For busy routines. Focus on hydration and goal review.",
    difficulty: "Beginner",
    duration: 15,
    premium: false,
    xp_reward: 20,
    steps: ["Drink water", "Make bed", "Stretch", "Review goals"]
  },
  {
    id: "sleep-opt",
    name: "Sleep Optimization",
    category: "Night",
    description: "Wind down correctly to guarantee deep sleep cycles.",
    difficulty: "Beginner",
    duration: 30,
    premium: false,
    xp_reward: 30,
    steps: ["Phone away", "Review day", "Journal", "Read a book", "Sleep preparation"]
  },
  {
    id: "digital-detox",
    name: "Digital Detox",
    category: "Night",
    description: "Cleanse social stimuli and prepare the mind for recovery.",
    difficulty: "Beginner",
    duration: 40,
    premium: false,
    xp_reward: 40,
    steps: ["No social media", "Self reflection", "Plan tomorrow", "Deep breathing relax"]
  },
  {
    id: "beg-fitness",
    name: "Beginner Fitness",
    category: "Fitness",
    description: "Build consistency with basic exercises and proper hydration.",
    difficulty: "Beginner",
    duration: 50,
    premium: false,
    xp_reward: 40,
    steps: ["Warm up", "Light workout", "Protein shake", "Drink water", "Cooldown stretch", "Track progress"]
  },
  {
    id: "muscle-build",
    name: "Muscle Building System",
    category: "Fitness",
    description: "Track split weight metrics, macros, and workout intensity.",
    difficulty: "Advanced",
    duration: 75,
    premium: true,
    xp_reward: 75,
    steps: ["Workout split execution", "Nutrition tracking", "Protein target", "Weight logging", "Active recovery"]
  },
  {
    id: "stud-growth",
    name: "Student Growth System",
    category: "Study",
    description: "Master assignments, reading reviews, and learning sessions.",
    difficulty: "Intermediate",
    duration: 90,
    premium: false,
    xp_reward: 60,
    steps: ["Morning review", "Study block focus", "Active revision", "Learning core cards", "Taking summary notes", "Sleep preparation"]
  },
  {
    id: "ent-mode",
    name: "Entrepreneur Mode",
    category: "Career",
    description: "Increase leverage by planning goals, networking, and deep work blocks.",
    difficulty: "Advanced",
    duration: 120,
    premium: true,
    xp_reward: 100,
    steps: ["Daily goal planning", "Deep work blocks", "Business study", "Networking email", "Review core KPIs"]
  },
  {
    id: "mind-reset",
    name: "Mind Reset",
    category: "Mental Health",
    description: "Decompress mental anxiety and practice active gratitude.",
    difficulty: "Beginner",
    duration: 30,
    premium: false,
    xp_reward: 30,
    steps: ["Meditation focus", "Deep breathing exercises", "Gratitude journal", "Expressing gratitude", "Mindful walk"]
  },
  {
    id: "monk-mode",
    name: "Monk Mode",
    category: "Premium",
    description: "30-day transformation isolating social triggers and bad habits.",
    difficulty: "Advanced",
    duration: 120,
    premium: true,
    xp_reward: 500,
    steps: ["Wake up early", "Exercise", "Reading session", "Journaling", "Cold therapy", "Healthy eating", "No distractions", "Goal review"]
  },
  {
    id: "athlete-os",
    name: "Athlete OS",
    category: "Premium",
    description: "Professional level exercise planning, macro checks, and recovery logs.",
    difficulty: "Advanced",
    duration: 180,
    premium: true,
    xp_reward: 1000,
    steps: ["Targeted athletic workout", "Macros calculation", "Weight logger", "Active recovery checks", "Hydration goal checks"]
  }
];

const CATEGORIES = ["Popular", "Morning", "Night", "Fitness", "Study", "Career", "Mental Health", "Premium"];

export default function RoutineBuilder({ selectedDate = new Date() }) {
  const { SURFACE, SURFACE2, BORDER, TEXT, MUTED, G, G2 } = useTheme();
  const { user } = useAuth();
  const { awardXp, triggerToast, isPro } = useUser();
  const userId = user?.id || "guest";
  const dateStr = selectedDate.toISOString().split("T")[0];

  // --- States ---
  const [activeCategory, setActiveCategory] = useState("Popular");
  const [searchQuery, setSearchQuery] = useState("");
  const [customRoutines, setCustomRoutines] = useState([]);

  // Modals / Detail Preview
  const [previewRoutine, setPreviewRoutine] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Playing routine states
  const [activeRoutine, setActiveRoutine] = useState(null);
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [routineCompleted, setRoutineCompleted] = useState(false);
  const [stepTimer, setStepTimer] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  // New Custom Routine Form
  const [newRoutine, setNewRoutine] = useState({
    name: "",
    category: "Morning",
    description: "",
    difficulty: "Beginner",
    duration: 30,
    steps: [""]
  });

  const timerRef = useRef(null);

  // Load Custom User Routines
  useEffect(() => {
    if (user) {
      userService.getRoutines(user.id)
        .then(data => {
          setCustomRoutines(data);
        })
        .catch(err => {
          console.error("Error fetching routines from Supabase:", err);
          const saved = localStorage.getItem(`custom_routines_${userId}`);
          if (saved) setCustomRoutines(JSON.parse(saved));
        });
    } else {
      const saved = localStorage.getItem(`custom_routines_guest`);
      if (saved) setCustomRoutines(JSON.parse(saved));
    }
  }, [user, userId]);

  const saveCustomRoutines = (list) => {
    setCustomRoutines(list);
    localStorage.setItem(user ? `custom_routines_${userId}` : `custom_routines_guest`, JSON.stringify(list));
  };

  // Timer logic for active player
  useEffect(() => {
    if (timerRunning) {
      timerRef.current = setInterval(() => {
        setStepTimer((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timerRunning]);

  // Combined routines list (built-in templates + custom ones matching active category)
  const allRoutines = [...ROUTINE_TEMPLATES, ...customRoutines];
  
  const filteredRoutines = allRoutines
    .filter((r) => r.category === activeCategory)
    .filter((r) =>
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.description.toLowerCase().includes(searchQuery.toLowerCase())
    );

  const startRoutinePlay = (routine) => {
    if (routine.premium && !isPro) {
      triggerToast("🔒 Monk Mode / Athlete OS routines are Pro-only. Upgrade in the Shop tab!");
      return;
    }
    if (!routine.steps.length || routine.steps.every(s => !s.trim())) {
      triggerToast("⚠️ Add steps to this routine first!");
      return;
    }
    setPreviewRoutine(null);
    setActiveRoutine(routine);
    setCurrentStepIdx(0);
    setRoutineCompleted(false);
    setStepTimer(0);
    setTimerRunning(true);
  };

  const nextStep = () => {
    if (currentStepIdx < activeRoutine.steps.length - 1) {
      setCurrentStepIdx((prev) => prev + 1);
      setStepTimer(0);
    } else {
      // Finished Routine!
      setTimerRunning(false);
      setRoutineCompleted(true);
      const totalXp = (activeRoutine.xp_reward || 25) + 25;
      awardXp(totalXp, `Routine: ${activeRoutine.name}`);
      triggerToast(`🏆 Completed: ${activeRoutine.name}! +${totalXp} XP!`);

      if (user) {
        habitService.saveRoutineScore(user.id, dateStr, 100)
          .then(() => {
            localStorage.setItem(`routine_score_${userId}_${dateStr}`, "100");
          })
          .catch(console.error);
      } else {
        localStorage.setItem(`routine_score_${userId}_${dateStr}`, "100");
      }
    }
  };

  const quitRoutine = () => {
    if (activeRoutine && activeRoutine.steps.length > 0) {
      const pct = Math.round((currentStepIdx / activeRoutine.steps.length) * 100);
      if (user) {
        habitService.saveRoutineScore(user.id, dateStr, pct)
          .then(() => {
            localStorage.setItem(`routine_score_${userId}_${dateStr}`, String(pct));
          })
          .catch(console.error);
      } else {
        localStorage.setItem(`routine_score_${userId}_${dateStr}`, String(pct));
      }
    }
    setActiveRoutine(null);
    setTimerRunning(false);
  };

  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  // Custom step add/change handlers
  const handleAddStepField = () => {
    setNewRoutine({ ...newRoutine, steps: [...newRoutine.steps, ""] });
  };

  const handleStepValueChange = (idx, val) => {
    const updated = [...newRoutine.steps];
    updated[idx] = val;
    setNewRoutine({ ...newRoutine, steps: updated });
  };

  const handleSaveCustomRoutine = () => {
    if (!newRoutine.name.trim() || newRoutine.steps.some(s => !s.trim())) {
      triggerToast("⚠️ Please enter a routine name and fill out all step text.");
      return;
    }
    const item = {
      name: newRoutine.name.trim(),
      category: newRoutine.category,
      description: newRoutine.description.trim() || "Custom user routine.",
      difficulty: newRoutine.difficulty,
      duration: parseInt(newRoutine.duration),
      premium: false,
      xp_reward: 30,
      steps: newRoutine.steps.map((s) => s.trim())
    };

    if (user) {
      userService.createRoutine(user.id, item)
        .then(created => {
          setCustomRoutines([...customRoutines, created]);
          triggerToast("✨ Custom routine saved to cloud!");
        })
        .catch(err => {
          console.error("Error saving routine to Supabase:", err);
          saveCustomRoutines([...customRoutines, { id: `custom_${Date.now()}`, ...item }]);
        });
    } else {
      saveCustomRoutines([...customRoutines, { id: `custom_${Date.now()}`, ...item }]);
      triggerToast("✨ Custom routine created!");
    }

    setShowCreateModal(false);
    setNewRoutine({ name: "", category: "Morning", description: "", difficulty: "Beginner", duration: 30, steps: [""] });
  };

  return (
    <div className="fade-in" style={{ display: "flex", flexDirection: "column", gap: 24, paddingBottom: 40 }}>
      {/* Active Routine Player Mode */}
      {activeRoutine ? (
        <div style={{
          background: SURFACE,
          border: `1px solid ${BORDER}`,
          borderRadius: 24,
          padding: "48px 24px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "450px",
          position: "relative",
          boxShadow: "0 20px 50px rgba(0,0,0,0.3)",
          overflow: "hidden"
        }}>
          <div style={{ position: "absolute", width: "300px", height: "300px", background: `${G}11`, filter: "blur(80px)", borderRadius: "50%", top: "10%", zIndex: 1 }} />
          <button onClick={quitRoutine} style={{ position: "absolute", top: 24, right: 24, padding: "8px 16px", borderRadius: 10, border: `1px solid ${BORDER}`, background: SURFACE2, color: MUTED, cursor: "pointer", fontSize: 12, fontWeight: 700, zIndex: 10 }}>✕ Quit Routine</button>

          {!routineCompleted ? (
            <div style={{ zIndex: 5, textAlign: "center", display: "flex", flexDirection: "column", gap: 24, width: "100%", maxWidth: "500px" }}>
              <div>
                <span style={{ fontSize: 12, fontWeight: 700, color: G, letterSpacing: "0.1em", textTransform: "uppercase" }}>Playing: {activeRoutine.name}</span>
                <h2 style={{ fontSize: 36, fontWeight: 800, color: TEXT, marginTop: 12 }}>{activeRoutine.steps[currentStepIdx]}</h2>
              </div>
              <div style={{ fontSize: 32, fontFamily: "monospace", color: TEXT, fontWeight: "bold" }}>⏱️ {formatTimer(stepTimer)}</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: MUTED }}>
                  <span>Step {currentStepIdx + 1} of {activeRoutine.steps.length}</span>
                  <span>{Math.round((currentStepIdx / activeRoutine.steps.length) * 100)}% Complete</span>
                </div>
                <div style={{ height: 10, background: SURFACE2, borderRadius: 5, overflow: "hidden", border: `1px solid ${BORDER}` }}>
                  <div style={{ height: "100%", width: `${(currentStepIdx / activeRoutine.steps.length) * 100}%`, background: `linear-gradient(90deg, ${G2}, ${G})`, transition: "width 0.4s ease" }} />
                </div>
              </div>
              <button onClick={nextStep} style={{ padding: "16px", borderRadius: 14, border: "none", background: `linear-gradient(135deg, ${G}, ${G2})`, color: "#000", fontWeight: 800, fontSize: 16, cursor: "pointer", boxShadow: `0 8px 25px ${G}33` }}>
                {currentStepIdx === activeRoutine.steps.length - 1 ? "🎉 Finish Routine" : "✓ Next Step"}
              </button>
            </div>
          ) : (
            <div style={{ zIndex: 5, textAlign: "center", display: "flex", flexDirection: "column", gap: 20, alignItems: "center" }}>
              <div style={{ fontSize: 80 }}>🏆</div>
              <h2 style={{ fontSize: 28, fontWeight: 800, color: G }}>Routine Completed!</h2>
              <p style={{ color: MUTED, maxWidth: 300 }}>Awesome job! You finished <strong>{activeRoutine.name}</strong> today and earned <strong>+{activeRoutine.xp_reward || 25} XP</strong>!</p>
              <button onClick={() => setActiveRoutine(null)} style={{ padding: "12px 32px", borderRadius: 12, border: "none", background: G, color: "#000", fontWeight: 700, cursor: "pointer", marginTop: 10 }}>Done</button>
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Header section */}
          <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 20, padding: 24 }}>
            <h2 style={{ fontSize: 20, fontWeight: 800, color: TEXT }}>🔄 Routine Library</h2>
            <p style={{ fontSize: 13, color: MUTED, marginTop: 4 }}>Build systems that run your life. Choose a routine template or create your own custom system.</p>
          </div>

          {/* Search + Create action section */}
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "space-between", alignItems: "center" }}>
            <input
              type="text"
              placeholder="🔍 Search routines by name or keywords..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ flex: 1, minWidth: "260px", padding: "10px 16px", borderRadius: 10, border: `1px solid ${BORDER}`, background: SURFACE, color: TEXT, fontSize: 13, outline: "none" }}
            />
            <Button onClick={() => setShowCreateModal(true)}>+ Create Custom Routine</Button>
          </div>

          {/* Horizontal Category Navigation Tabs */}
          <div style={{ display: "flex", gap: 10, overflowX: "auto", borderBottom: `1px solid ${BORDER}44`, paddingBottom: 10 }}>
            {CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  style={{
                    padding: "8px 16px",
                    borderRadius: 8,
                    border: "none",
                    background: isActive ? `${G}15` : "transparent",
                    color: isActive ? G : MUTED,
                    fontWeight: 700,
                    fontSize: 13,
                    cursor: "pointer",
                    transition: "all 0.15s",
                    whiteSpace: "nowrap"
                  }}
                >
                  {cat === "Popular" ? "🔥 Popular" : cat === "Morning" ? "☀️ Morning" : cat === "Night" ? "🌙 Night" : cat === "Fitness" ? "💪 Fitness" : cat === "Study" ? "📚 Study" : cat === "Career" ? "🚀 Career" : cat === "Mental Health" ? "🧘 Mental Health" : "💎 Premium"}
                </button>
              );
            })}
          </div>

          {/* Grid of routines cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 20 }}>
            {filteredRoutines.length === 0 ? (
              <p style={{ color: MUTED, fontSize: 13, gridColumn: "1/-1", textAlign: "center", padding: "30px 0" }}>No routines found matching these parameters.</p>
            ) : (
              filteredRoutines.map((routine) => (
                <Card key={routine.id} style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", minHeight: "220px", position: "relative" }}>
                  {routine.premium && (
                    <span style={{ position: "absolute", top: 12, right: 12, fontSize: 11, fontWeight: 700, background: "#a78bfa15", color: "#a78bfa", padding: "4px 8px", borderRadius: 6 }}>
                      💎 Premium
                    </span>
                  )}
                  <div>
                    <h3 style={{ fontSize: 16, fontWeight: 800, color: TEXT, marginBottom: 8 }}>{routine.name}</h3>
                    <p style={{ fontSize: 12, color: MUTED, lineHeight: 1.5, marginBottom: 16 }}>{routine.description}</p>
                  </div>
                  <div>
                    <div style={{ display: "flex", gap: 12, fontSize: 11, color: MUTED, marginBottom: 16 }}>
                      <span>⏱️ {routine.duration} mins</span>
                      <span>🔥 {routine.steps.length} habits</span>
                      <span style={{ color: routine.difficulty === "Advanced" ? "#ef4444" : routine.difficulty === "Intermediate" ? "#ffd166" : G }}>
                        ⭐ {routine.difficulty}
                      </span>
                    </div>
                    <div style={{ display: "flex", gap: 10 }}>
                      <Button onClick={() => setPreviewRoutine(routine)} variant="outline" style={{ flex: 1, padding: "8px" }}>Preview</Button>
                      <Button onClick={() => startRoutinePlay(routine)} style={{ flex: 1, padding: "8px" }}>
                        {routine.premium && !isPro ? "Unlock 🔒" : "Start"}
                      </Button>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        </>
      )}

      {/* Routine Detail Preview Modal */}
      {previewRoutine && (
        <Modal onClose={() => setPreviewRoutine(null)}>
          <h2 style={{ fontSize: 18, fontWeight: 800, color: TEXT }}>{previewRoutine.name}</h2>
          <p style={{ color: MUTED, fontSize: 12, marginTop: 4 }}>{previewRoutine.description}</p>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, margin: "20px 0", background: SURFACE2, padding: 14, borderRadius: 12 }}>
            <div>
              <span style={{ fontSize: 11, color: MUTED, display: "block" }}>Duration:</span>
              <strong style={{ fontSize: 13, color: TEXT }}>{previewRoutine.duration} minutes</strong>
            </div>
            <div>
              <span style={{ fontSize: 11, color: MUTED, display: "block" }}>Difficulty:</span>
              <strong style={{ fontSize: 13, color: TEXT }}>{previewRoutine.difficulty}</strong>
            </div>
          </div>

          <div style={{ marginBottom: 20 }}>
            <h4 style={{ fontSize: 12, fontWeight: 700, color: MUTED, textTransform: "uppercase", marginBottom: 10 }}>Routines Steps ({previewRoutine.steps.length})</h4>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: "200px", overflowY: "auto" }}>
              {previewRoutine.steps.map((s, idx) => (
                <div key={idx} style={{ display: "flex", gap: 10, fontSize: 13, color: TEXT, alignItems: "center" }}>
                  <span style={{ color: G, fontWeight: 800 }}>{idx + 1}.</span>
                  <span>{s}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: `1px solid ${BORDER}33`, paddingTop: 16 }}>
            <div>
              <span style={{ fontSize: 11, color: MUTED, display: "block" }}>XP Reward:</span>
              <strong style={{ fontSize: 14, color: G }}>+{previewRoutine.xp_reward} XP</strong>
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <Button onClick={() => setPreviewRoutine(null)} variant="outline">Close</Button>
              <Button onClick={() => startRoutinePlay(previewRoutine)}>Start Routine</Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Create Custom Routine Modal */}
      {showCreateModal && (
        <Modal onClose={() => setShowCreateModal(false)} width={460}>
          <h2 style={{ fontSize: 18, fontWeight: 800, color: TEXT, marginBottom: 16 }}>Custom Routine Builder</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 14, maxHeight: "400px", overflowY: "auto", paddingRight: 6 }}>
            <div>
              <label style={{ fontSize: 11, color: MUTED, display: "block", marginBottom: 6 }}>Routine Name</label>
              <input
                placeholder="e.g. After-Work Decompress"
                value={newRoutine.name}
                onChange={(e) => setNewRoutine({ ...newRoutine, name: e.target.value })}
                style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT, fontSize: 13 }}
              />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <div>
                <label style={{ fontSize: 11, color: MUTED, display: "block", marginBottom: 6 }}>Category</label>
                <select
                  value={newRoutine.category}
                  onChange={(e) => setNewRoutine({ ...newRoutine, category: e.target.value })}
                  style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT, fontSize: 13 }}
                >
                  {CATEGORIES.filter(c => c !== "Popular" && c !== "Premium").map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 11, color: MUTED, display: "block", marginBottom: 6 }}>Difficulty</label>
                <select
                  value={newRoutine.difficulty}
                  onChange={(e) => setNewRoutine({ ...newRoutine, difficulty: e.target.value })}
                  style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT, fontSize: 13 }}
                >
                  <option>Beginner</option>
                  <option>Intermediate</option>
                  <option>Advanced</option>
                </select>
              </div>
            </div>
            <div>
              <label style={{ fontSize: 11, color: MUTED, display: "block", marginBottom: 6 }}>Description</label>
              <input
                placeholder="Brief routine summary description..."
                value={newRoutine.description}
                onChange={(e) => setNewRoutine({ ...newRoutine, description: e.target.value })}
                style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT, fontSize: 13 }}
              />
            </div>

            {/* Custom Steps List Inputs */}
            <div>
              <label style={{ fontSize: 11, color: MUTED, display: "block", marginBottom: 6, fontWeight: 700 }}>Routine Steps</label>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {newRoutine.steps.map((step, idx) => (
                  <div key={idx} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <span style={{ fontSize: 12, fontWeight: 800, color: G, width: 14 }}>{idx + 1}</span>
                    <input
                      placeholder="step actions e.g. Stretch body"
                      value={step}
                      onChange={(e) => handleStepValueChange(idx, e.target.value)}
                      style={{ flex: 1, padding: "8px 12px", borderRadius: 8, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT, fontSize: 13 }}
                    />
                  </div>
                ))}
                <Button onClick={handleAddStepField} variant="outline" style={{ padding: "6px", fontSize: 12 }}>+ Add Step</Button>
              </div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 20, borderTop: `1px solid ${BORDER}33`, paddingTop: 16 }}>
            <Button onClick={() => setShowCreateModal(false)} variant="outline" style={{ flex: 1 }}>Cancel</Button>
            <Button onClick={handleSaveCustomRoutine} style={{ flex: 2 }}>Save Routine</Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
