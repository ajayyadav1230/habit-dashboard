/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable react-hooks/purity */
import { useState, useEffect } from "react";
import { useTheme } from "../../context/ThemeContext";
import { useUser } from "../../context/UserContext";
import { useAuth } from "../../context/AuthContext";
import { aiService } from "../../services/aiService";
import { taskService } from "../../services/taskService";
import { goalService } from "../../services/goalService";
import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import useDeviceType from "../../hooks/useDeviceType";

export default function GoalPilot() {
  const { SURFACE, SURFACE2, BORDER, TEXT, MUTED, G, G2 } = useTheme();
  const { triggerToast, awardXp } = useUser();
  const { user } = useAuth();
  const userId = user?.id || "guest";

  // --- States ---
  const { isMobile } = useDeviceType();
  const [activeMobileTab, setActiveMobileTab] = useState("roadmap");
  const [showAllResources, setShowAllResources] = useState(false);
  
  const [viewState, setViewState] = useState("onboarding"); // onboarding | profiling | generating | roadmap
  const [goalInput, setGoalInput] = useState("");
  const [profile, setProfile] = useState({
    skillLevel: "Beginner",
    timeCommitment: "1-2 Hours/Day",
    deadline: "6 Months",
    language: "English"
  });

  // Simulation loader log lines
  const [scanLogs, setScanLogs] = useState([]);
  const [activeRoadmap, setActiveRoadmap] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(1);
  const [completedTaskIds, setCompletedTaskIds] = useState([]);
  const [rescheduleInput, setRescheduleInput] = useState("");
  const [rescheduling, setRescheduling] = useState(false);
  const [importedMonths, setImportedMonths] = useState([]);

  // Quiz States
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [expandedTaskName, setExpandedTaskName] = useState(null);

  // Load active roadmap from database or localStorage
  useEffect(() => {
    if (user) {
      goalService.getRoadmap(user.id)
        .then(data => {
          if (data) {
            setActiveRoadmap(data.roadmap || null);
            setCompletedTaskIds(data.completed_task_ids || []);
            setImportedMonths(data.imported_months || []);
            if (data.roadmap) setViewState("roadmap");
          }
        })
        .catch(err => {
          console.error("Error loading roadmap:", err);
          const saved = localStorage.getItem(`goalpilot_roadmap_${userId}`);
          if (saved) {
            try {
              const parsed = JSON.parse(saved);
              setActiveRoadmap(parsed);
              setViewState("roadmap");
            } catch { /* ignore */ }
          }
        });
    } else {
      const saved = localStorage.getItem(`goalpilot_roadmap_${userId}`);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setActiveRoadmap(parsed);
          setViewState("roadmap");
        } catch { /* ignore */ }
      }

      const savedCompleted = localStorage.getItem(`goalpilot_completed_${userId}`);
      if (savedCompleted) {
        try { setCompletedTaskIds(JSON.parse(savedCompleted)); } catch { /* ignore */ }
      }

      const savedImported = localStorage.getItem(`goalpilot_imported_${userId}`);
      if (savedImported) {
        try { setImportedMonths(JSON.parse(savedImported)); } catch { /* ignore */ }
      }
    }
  }, [userId, user]);

  // Save changes
  const saveRoadmap = (roadmap) => {
    setActiveRoadmap(roadmap);
    if (user) {
      goalService.saveRoadmap(user.id, { roadmap }).catch(console.error);
    } else {
      localStorage.setItem(`goalpilot_roadmap_${userId}`, JSON.stringify(roadmap));
    }
  };

  const handleStartProfiling = () => {
    if (!goalInput.trim()) {
      alert("Please enter a goal first!");
      return;
    }
    setViewState("profiling");
  };

  const handleGenerate = async () => {
    setViewState("generating");
    setScanLogs([]);

    const simulationSteps = [
      "🔍 Extracting domain semantics...",
      "🧬 Parsing user skill constraints...",
      "🎯 Constructing sequential dependency map...",
      "📚 Curating learning links & mini-projects...",
      "✨ Building final execution timeline..."
    ];

    // Run premium animated scanning console logs
    for (let i = 0; i < simulationSteps.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 600));
      setScanLogs(prev => [...prev, simulationSteps[i]]);
    }

    try {
      const roadmap = await aiService.generateRoadmap(goalInput, profile);
      saveRoadmap(roadmap);
      setViewState("roadmap");
      setSelectedMonth(1);
      triggerToast("🧭 GoalPilot roadmap generated successfully!");
      awardXp(50, "Generated AI Goal Roadmap");
    } catch (err) {
      console.error(err);
      triggerToast("❌ Failed to query Gemini. Using local template.");
      setViewState("onboarding");
    }
  };

  const handleToggleTask = (taskName) => {
    const next = completedTaskIds.includes(taskName)
      ? completedTaskIds.filter(id => id !== taskName)
      : [...completedTaskIds, taskName];
    setCompletedTaskIds(next);

    if (user) {
      goalService.saveRoadmap(user.id, { completed_task_ids: next }).catch(console.error);
    } else {
      localStorage.setItem(`goalpilot_completed_${userId}`, JSON.stringify(next));
    }

    if (!completedTaskIds.includes(taskName)) {
      awardXp(10, `Completed task: ${taskName}`);
      triggerToast("🎯 Task check-in! +10 XP");
    }
  };

  const handleReschedule = async () => {
    if (!rescheduleInput.trim()) return;
    setRescheduling(true);
    triggerToast("⚡ AI Refactoring Roadmap...");

    try {
      const adjusted = await aiService.rescheduleRoadmap(activeRoadmap, rescheduleInput);
      saveRoadmap(adjusted);
      setRescheduleInput("");
      triggerToast("✅ Roadmap adjusted successfully!");
    } catch (err) {
      console.error(err);
      triggerToast("❌ Failed to adjust roadmap.");
    } finally {
      setRescheduling(false);
    }
  };

  const handleImportToPlanner = async (monthIndex) => {
    const milestone = activeRoadmap.milestones.find(m => m.month === monthIndex);
    if (!milestone) return;

    triggerToast("📅 Importing tasks to Planner...");
    let imported = 0;

    // Get existing tasks to check for duplicates
    let existingTasks = [];
    if (user) {
      try {
        existingTasks = await taskService.getTasks(user.id);
      } catch (err) {
        console.error(err);
      }
    } else {
      const saved = localStorage.getItem("tasks_guest");
      existingTasks = saved ? JSON.parse(saved) : [];
    }

    const todayStr = new Date().toISOString().split("T")[0];
    const tasksToAdd = [];

    for (const t of milestone.tasks) {
      const title = `[GoalPilot] ${t.task_name}`;
      const isDuplicate = existingTasks.some(ext => 
        ext.title === title && 
        ext.due_date === todayStr && 
        !ext.completed
      );

      if (isDuplicate) {
        continue;
      }

      tasksToAdd.push({
        title,
        due_date: todayStr,
        priority: "High",
        completed: false
      });
    }

    if (tasksToAdd.length === 0) {
      triggerToast("ℹ️ Milestone tasks are already in today's Planner!");
      return;
    }

    if (user) {
      for (const newTaskObj of tasksToAdd) {
        try {
          await taskService.createTask(user.id, newTaskObj);
          imported++;
        } catch (err) {
          console.error(err);
        }
      }
    } else {
      const saved = localStorage.getItem("tasks_guest");
      const existing = saved ? JSON.parse(saved) : [];
      tasksToAdd.forEach((newTaskObj, idx) => {
        existing.push({ id: Date.now() + idx, ...newTaskObj });
        imported++;
      });
      localStorage.setItem("tasks_guest", JSON.stringify(existing));
    }

    const nextImported = [...importedMonths, monthIndex];
    setImportedMonths(nextImported);
    if (user) {
      goalService.saveRoadmap(user.id, { imported_months: nextImported }).catch(console.error);
    } else {
      localStorage.setItem(`goalpilot_imported_${userId}`, JSON.stringify(nextImported));
    }

    triggerToast(`✨ Successfully imported ${imported} new tasks to your Daily Planner!`);
  };

  const handleResetGoal = () => {
    if (window.confirm("Are you sure you want to delete this roadmap and start over?")) {
      if (user) {
        goalService.clearRoadmap(user.id).catch(console.error);
      } else {
        localStorage.removeItem(`goalpilot_roadmap_${userId}`);
        localStorage.removeItem(`goalpilot_completed_${userId}`);
        localStorage.removeItem(`goalpilot_imported_${userId}`);
      }
      setActiveRoadmap(null);
      setCompletedTaskIds([]);
      setImportedMonths([]);
      setExpandedTaskName(null);
      setGoalInput("");
      setViewState("onboarding");
    }
  };

  const handleSelectOption = (qIdx, optIdx) => {
    if (quizSubmitted) return;
    setQuizAnswers(prev => ({ ...prev, [qIdx]: optIdx }));
  };

  const handleSubmitQuiz = () => {
    if (!activeQuiz) return;
    let score = 0;
    activeQuiz.questions.forEach((q, idx) => {
      if (quizAnswers[idx] === q.correct_index) {
        score++;
      }
    });
    setQuizScore(score);
    setQuizSubmitted(true);

    if (score === activeQuiz.questions.length) {
      awardXp(30, `Passed Quiz: ${activeQuiz.quiz_title}`);
      triggerToast("🎓 Quiz passed with 100%! +30 XP");
    } else {
      triggerToast("❌ Quiz graded. Try again to get 100%!");
    }
  };

  const handleCloseQuiz = () => {
    setActiveQuiz(null);
    setQuizAnswers({});
    setQuizSubmitted(false);
    setQuizScore(0);
  };

  // Calculations for progress gauge
  const totalTasks = activeRoadmap?.milestones.reduce((acc, m) => acc + m.tasks.length, 0) || 0;
  const completedTasksCount = activeRoadmap?.milestones.reduce((acc, m) => {
    const monthDone = m.tasks.filter(t => completedTaskIds.includes(t.task_name)).length;
    return acc + monthDone;
  }, 0) || 0;
  const progressPercent = totalTasks ? Math.round((completedTasksCount / totalTasks) * 100) : 0;

  return (
    <div className="fade-in" style={{ paddingBottom: 60 }}>
      {/* HEADER SECTION */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 900, color: TEXT, display: "flex", alignItems: "center", gap: 10 }}>
            <span>🧭</span> GoalPilot AI
          </h1>
          <p style={{ color: MUTED, fontSize: 13, marginTop: 4 }}>
            Adaptive project manager and personalized execution planner.
          </p>
        </div>
        {viewState === "roadmap" && (
          <Button onClick={handleResetGoal} variant="outline" style={{ border: `1px solid ${BORDER}` }}>
            🔄 Reset Goal
          </Button>
        )}
      </div>

      {/* ── STAGE 1: ONBOARDING INPUT ── */}
      {viewState === "onboarding" && (
        <Card style={{ padding: 40, textAlign: "center", maxWidth: 640, margin: "40px auto 0", display: "flex", flexDirection: "column", gap: 24, borderRadius: 24 }}>
          <div style={{ fontSize: 48 }}>🧭</div>
          <div>
            <h2 style={{ fontSize: 22, fontWeight: 800, color: TEXT }}>Map Your Execution System</h2>
            <p style={{ color: MUTED, fontSize: 13, marginTop: 8, lineHeight: 1.6 }}>
              Write down any goal (learning piano, coding a SaaS, losing weight). GoalPilot will analyze prereqs, profile your resources, and build a dynamic checklist.
            </p>
          </div>
          <input
            type="text"
            placeholder="e.g. Become a Data Scientist in 6 Months"
            value={goalInput}
            onChange={e => setGoalInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleStartProfiling()}
            style={{
              padding: "16px 20px",
              borderRadius: 14,
              border: `1px solid ${BORDER}`,
              background: SURFACE2,
              color: TEXT,
              fontSize: 15,
              outline: "none",
              textAlign: "center"
            }}
          />
          <Button
            onClick={handleStartProfiling}
            style={{
              background: `linear-gradient(135deg, ${G}, ${G2})`,
              color: "#000",
              fontWeight: 800,
              padding: "14px 28px",
              borderRadius: 14,
              fontSize: 14
            }}
          >
            Launch Setup Wizard ➜
          </Button>
        </Card>
      )}

      {/* ── STAGE 2: USER PROFILING WIZARD ── */}
      {viewState === "profiling" && (
        <Card style={{ padding: 32, maxWidth: 600, margin: "40px auto 0", display: "flex", flexDirection: "column", gap: 24 }}>
          <div>
            <h3 style={{ fontSize: 18, fontWeight: 800, color: TEXT }}>Profile Questionnaire</h3>
            <p style={{ color: MUTED, fontSize: 12, marginTop: 4 }}>Configure your constraints to create a custom study pipeline.</p>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: MUTED, marginBottom: 8 }}>CURRENT SKILL LEVEL</label>
              <select
                value={profile.skillLevel}
                onChange={e => setProfile({ ...profile, skillLevel: e.target.value })}
                style={{ width: "100%", padding: 12, borderRadius: 10, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT }}
              >
                <option value="Beginner">Beginner (No background context)</option>
                <option value="Intermediate">Intermediate (Basic foundations done)</option>
                <option value="Advanced">Advanced (Want speed acceleration)</option>
              </select>
            </div>

            <div>
              <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: MUTED, marginBottom: 8 }}>DAILY TIME COMMITMENT</label>
              <select
                value={profile.timeCommitment}
                onChange={e => setProfile({ ...profile, timeCommitment: e.target.value })}
                style={{ width: "100%", padding: 12, borderRadius: 10, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT }}
              >
                <option value="30 Mins/Day">30 Mins/Day (Micro learning)</option>
                <option value="1-2 Hours/Day">1-2 Hours/Day (Steady progress)</option>
                <option value="3-4 Hours/Day">3-4 Hours/Day (High intensity)</option>
                <option value="Full Time">Full Time (Hyper acceleration)</option>
              </select>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div>
                <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: MUTED, marginBottom: 8 }}>TARGET TIMELINE</label>
                <select
                  value={profile.deadline}
                  onChange={e => setProfile({ ...profile, deadline: e.target.value })}
                  style={{ width: "100%", padding: 12, borderRadius: 10, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT }}
                >
                  <option value="3 Months">3 Months</option>
                  <option value="6 Months">6 Months</option>
                  <option value="12 Months">12 Months</option>
                </select>
              </div>
              <div>
                <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: MUTED, marginBottom: 8 }}>PRIMARY LANGUAGE</label>
                <select
                  value={profile.language}
                  onChange={e => setProfile({ ...profile, language: e.target.value })}
                  style={{ width: "100%", padding: 12, borderRadius: 10, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT }}
                >
                  <option value="English">English</option>
                  <option value="Spanish">Español</option>
                  <option value="Hindi">हिन्दी</option>
                  <option value="French">Français</option>
                </select>
              </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
            <Button onClick={() => setViewState("onboarding")} variant="outline" style={{ flex: 1 }}>Back</Button>
            <Button
              onClick={handleGenerate}
              style={{
                flex: 2,
                background: `linear-gradient(135deg, ${G}, ${G2})`,
                color: "#000",
                fontWeight: 800
              }}
            >
              Generate AI Plan
            </Button>
          </div>
        </Card>
      )}

      {/* ── STAGE 3: TERMINAL SCANNER LOADING ── */}
      {viewState === "generating" && (
        <Card style={{ padding: 32, maxWidth: 500, margin: "40px auto 0", background: "#0b0b10", border: "1px solid #1f2937" }}>
          <h4 style={{ fontSize: 14, fontWeight: 700, color: G, fontFamily: "monospace", marginBottom: 16 }}>[SYSTEM] GENERATING PILOT TIMELINE...</h4>
          <div style={{
            display: "flex",
            flexDirection: "column",
            gap: 10,
            fontFamily: "monospace",
            fontSize: 12,
            color: "#86efac",
            minHeight: 180
          }}>
            {scanLogs.map((log, idx) => (
              <div key={idx} className="fade-in">{log}</div>
            ))}
            <div style={{ color: MUTED, marginTop: 12 }} className="pulse">🤖 Refactoring modules...</div>
          </div>
        </Card>
      )}

      {/* ── STAGE 4: ROADMAP DASHBOARD VIEW ── */}
      {viewState === "roadmap" && activeRoadmap && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 24 }} className="goalpilot-grid">
          <style dangerouslySetInnerHTML={{ __html: `
            @media (min-width: 900px) {
              .goalpilot-grid {
                grid-template-columns: 1.1fr 1.9fr !important;
              }
            }
          `}} />

          {/* Mobile Sub-Navigation Tabs */}
          {isMobile && (
            <div style={{ display: "flex", gap: 6, background: SURFACE2, padding: 6, borderRadius: 16, border: `1px solid ${BORDER}33`, gridColumn: "1 / -1", overflowX: "auto" }}>
              {["roadmap", "tasks", "quiz", "coach"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => {
                    setActiveMobileTab(tab);
                    setShowAllResources(false);
                  }}
                  style={{
                    flex: 1, padding: "8px 12px", borderRadius: 12, border: "none",
                    background: activeMobileTab === tab ? `linear-gradient(135deg, ${G}, ${G2})` : "transparent",
                    color: activeMobileTab === tab ? "#000" : MUTED,
                    fontWeight: 800, fontSize: 11, cursor: "pointer", textTransform: "capitalize",
                    transition: "all 0.2s"
                  }}
                >
                  {tab}
                </button>
              ))}
            </div>
          )}

          {/* LEFT PANEL: GOAL STATS & TIMELINE GRAPH */}
          {(!isMobile || activeMobileTab === "roadmap") && (
            <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
              {/* Project Card */}
              <Card style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div>
                  <span style={{ fontSize: 10, fontWeight: 700, color: G, textTransform: "uppercase", letterSpacing: "0.06em" }}>Active Target</span>
                  <h3 style={{ fontSize: 16, fontWeight: 800, color: TEXT, marginTop: 4 }}>{activeRoadmap.goal}</h3>
                </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div style={{ background: SURFACE2, padding: 12, borderRadius: 12, border: `1px solid ${BORDER}33` }}>
                  <div style={{ fontSize: 10, color: MUTED }}>CATEGORY</div>
                  <strong style={{ fontSize: 12, color: TEXT, display: "block", marginTop: 4 }}>{activeRoadmap.category || "Skill Development"}</strong>
                </div>
                <div style={{ background: SURFACE2, padding: 12, borderRadius: 12, border: `1px solid ${BORDER}33` }}>
                  <div style={{ fontSize: 10, color: MUTED }}>DIFFICULTY</div>
                  <strong style={{ fontSize: 12, color: TEXT, display: "block", marginTop: 4 }}>{activeRoadmap.difficulty || "Intermediate"}</strong>
                </div>
              </div>

              {/* Progress Gauge */}
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, fontWeight: 700, marginBottom: 6 }}>
                  <span style={{ color: MUTED }}>ROADMAP COMPLETION</span>
                  <span style={{ color: G }}>{progressPercent}%</span>
                </div>
                <div style={{ height: 8, background: SURFACE2, borderRadius: 4, overflow: "hidden", border: `1px solid ${BORDER}33` }}>
                  <div style={{ height: "100%", width: `${progressPercent}%`, background: `linear-gradient(90deg, ${G}, ${G2})`, borderRadius: 4, transition: "width 0.4s ease" }} />
                </div>
              </div>
            </Card>

            {/* Target Skills */}
            {activeRoadmap.required_skills && activeRoadmap.required_skills.length > 0 && (
              <Card style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <h4 style={{ fontSize: 11, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em" }}>Target Skills to Acquire</h4>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {activeRoadmap.required_skills.map((skill, sIdx) => (
                    <span
                      key={sIdx}
                      style={{
                        padding: "6px 12px",
                        background: `${G}0d`,
                        border: `1px solid ${G}33`,
                        color: G,
                        borderRadius: 20,
                        fontSize: 11,
                        fontWeight: 700
                      }}
                    >
                      🎯 {skill}
                    </span>
                  ))}
                </div>
              </Card>
            )}

            {/* Monthly Timeline Blocks */}
            <Card>
              <h3 style={{ fontSize: 14, fontWeight: 800, color: TEXT, marginBottom: 16 }}>🗺️ Dependency Graph</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {activeRoadmap.milestones.map((m) => {
                  const isSelected = selectedMonth === m.month;
                  const monthTasks = m.tasks;
                  const doneInMonth = monthTasks.filter(t => completedTaskIds.includes(t.task_name)).length;
                  const monthPercent = monthTasks.length ? Math.round((doneInMonth / monthTasks.length) * 100) : 0;

                  return (
                    <div
                      key={m.month}
                      onClick={() => setSelectedMonth(m.month)}
                      style={{
                        padding: 16,
                        borderRadius: 16,
                        background: isSelected ? `${G}0a` : SURFACE2,
                        border: isSelected ? `1px solid ${G}` : `1px solid ${BORDER}33`,
                        cursor: "pointer",
                        transition: "all 0.2s ease"
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div>
                          <strong style={{ fontSize: 13, color: isSelected ? G : TEXT }}>Month {m.month}: {m.title}</strong>
                          <span style={{ display: "block", fontSize: 11, color: MUTED, marginTop: 4 }}>{m.tasks.length} subtasks mapped</span>
                        </div>
                        <span style={{ fontSize: 11, fontWeight: 800, color: monthPercent === 100 ? G : MUTED }}>
                          {monthPercent}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>
          )}

          {/* RIGHT PANEL: SELECTED MONTHLY ACTIONS */}
          {(!isMobile || activeMobileTab === "tasks" || activeMobileTab === "quiz" || activeMobileTab === "coach") && (
            <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            {activeRoadmap.milestones.find(m => m.month === selectedMonth) && (() => {
              const m = activeRoadmap.milestones.find(m => m.month === selectedMonth);
              const isImported = importedMonths.includes(m.month);
              const showTasks = !isMobile || activeMobileTab === "tasks";
              const showQuiz = !isMobile || activeMobileTab === "quiz";

              if (!showTasks && !showQuiz) return null;

              return (
                <Card style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", borderBottom: `1px solid ${BORDER}44`, paddingBottom: 14 }}>
                    <div>
                      <span style={{ fontSize: 10, fontWeight: 700, color: G, textTransform: "uppercase" }}>Month {m.month} Milestone</span>
                      <h3 style={{ fontSize: 18, fontWeight: 800, color: TEXT, marginTop: 4 }}>{m.title}</h3>
                      <p style={{ color: MUTED, fontSize: 12, marginTop: 4, lineHeight: 1.5 }}>{m.description}</p>
                    </div>
                    {showTasks && (
                      <Button
                        onClick={() => handleImportToPlanner(m.month)}
                        disabled={isImported}
                        style={{
                          padding: "6px 12px",
                          fontSize: 11,
                          flexShrink: 0,
                          background: isImported ? "#10b98122" : undefined,
                          border: isImported ? "1px solid #10b981" : undefined,
                          color: isImported ? "#10b981" : undefined
                        }}
                      >
                        {isImported ? "✓ Imported" : "📅 Import to Planner"}
                      </Button>
                    )}
                  </div>

                  {/* Tasks List */}
                  {showTasks && (
                    <div>
                      <h4 style={{ fontSize: 11, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 12 }}>Daily Action Items</h4>
                      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                        {m.tasks.map((t, idx) => {
                          const isChecked = completedTaskIds.includes(t.task_name);
                          const isExpanded = expandedTaskName === t.task_name;
                          return (
                            <div
                              key={idx}
                              style={{
                                display: "flex",
                                flexDirection: "column",
                                gap: 8,
                                background: SURFACE2,
                                border: `1px solid ${BORDER}44`,
                                borderRadius: 12,
                                padding: 12
                              }}
                            >
                              <div
                                onClick={() => handleToggleTask(t.task_name)}
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 12,
                                  cursor: "pointer"
                                }}
                              >
                                <div style={{
                                  width: 18,
                                  height: 18,
                                  borderRadius: 4,
                                  border: isChecked ? `1px solid ${G}` : `1px solid ${BORDER}`,
                                  background: isChecked ? G : "transparent",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  color: "#000",
                                  fontSize: 10,
                                  fontWeight: 900
                                }}>
                                  {isChecked && "✓"}
                                </div>
                                <div style={{ flex: 1 }}>
                                  <span style={{ fontSize: 13, color: isChecked ? MUTED : TEXT, textDecoration: isChecked ? "line-through" : "none" }}>
                                    {t.task_name}
                                  </span>
                                </div>
                                {t.theory_content && (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setExpandedTaskName(isExpanded ? null : t.task_name);
                                    }}
                                    style={{
                                      background: `${G}1a`,
                                      border: `1px solid ${G}44`,
                                      borderRadius: 6,
                                      color: G,
                                      cursor: "pointer",
                                      fontSize: 10,
                                      fontWeight: 800,
                                      padding: "4px 8px",
                                      display: "flex",
                                      alignItems: "center",
                                      gap: 4
                                    }}
                                  >
                                    {isExpanded ? "Collapse ▲" : "Theory 📖 ▼"}
                                  </button>
                                )}
                                <span style={{ fontSize: 11, color: MUTED }}>⏱️ {t.estimated_hours}h</span>
                              </div>
                              
                              {/* Inline Theory Explainer */}
                              {isExpanded && t.theory_content && (
                                <div
                                  className="fade-in"
                                  style={{
                                    marginTop: 4,
                                    padding: 12,
                                    background: SURFACE2,
                                    borderLeft: `3px solid ${G}`,
                                    borderRadius: 8,
                                    fontSize: 12,
                                    color: TEXT,
                                    lineHeight: 1.6
                                  }}
                                >
                                  <strong style={{ display: "block", color: G, fontSize: 10, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 6 }}>✦ AI Study Guide</strong>
                                  <div style={{ whiteSpace: "pre-line" }}>{t.theory_content}</div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Recommended Resources */}
                  {showTasks && m.tasks.some(t => t.resources?.length > 0) && (
                    <div>
                      <h4 style={{ fontSize: 11, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 10 }}>📚 Recommended Resources</h4>
                      {isMobile ? (
                        (() => {
                          const allResources = m.tasks.flatMap(t => t.resources || []).filter((v, i, self) => self.indexOf(v) === i);
                          const displayedResources = showAllResources ? allResources : allResources.slice(0, 3);
                          return (
                            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                              {displayedResources.map((res, rIdx) => (
                                <div key={rIdx} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: SURFACE2, padding: 12, borderRadius: 12, border: `1px solid ${BORDER}33` }}>
                                  <span style={{ fontSize: 12, fontWeight: 700, color: TEXT }}>{res}</span>
                                  <button
                                    onClick={() => triggerToast(`📖 Opening study resource: ${res}`)}
                                    style={{ background: `${G}15`, border: `1px solid ${G}44`, borderRadius: 8, color: G, fontSize: 10, fontWeight: 800, padding: "6px 12px", cursor: "pointer" }}
                                  >
                                    ▶ Read
                                  </button>
                                </div>
                              ))}
                              {!showAllResources && allResources.length > 3 && (
                                <button
                                  onClick={() => setShowAllResources(true)}
                                  style={{ background: "none", border: "none", color: G, fontSize: 11, fontWeight: 700, cursor: "pointer", alignSelf: "center", marginTop: 4 }}
                                >
                                  View All ({allResources.length})
                                </button>
                              )}
                            </div>
                          );
                        })()
                      ) : (
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                          {m.tasks.flatMap(t => t.resources || []).filter((v, i, self) => self.indexOf(v) === i).map((res, rIdx) => (
                            <span
                              key={rIdx}
                              style={{
                                padding: "6px 12px",
                                background: `${G}0d`,
                                border: `1px solid ${G}33`,
                                color: G,
                                borderRadius: 20,
                                fontSize: 11,
                                fontWeight: 700
                              }}
                            >
                              📖 {res}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Mini-Project Suggestion */}
                  {showQuiz && m.project_suggestion && (
                    <div style={{ background: `${G2}0a`, border: `1px solid ${G2}33`, borderRadius: 16, padding: 16 }}>
                      <span style={{ fontSize: 10, fontWeight: 700, color: G2, textTransform: "uppercase" }}>Month Challenge Project</span>
                      <strong style={{ display: "block", fontSize: 13, color: TEXT, marginTop: 4 }}>{m.project_suggestion.title}</strong>
                      <p style={{ fontSize: 12, color: MUTED, marginTop: 4, lineHeight: 1.5 }}>{m.project_suggestion.description}</p>
                    </div>
                  )}

                  {/* Quiz Assessment Button */}
                  {showQuiz && m.assessment && (
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: `${G}0a`, border: `1px solid ${G}33`, borderRadius: 16, padding: 16 }}>
                      <div>
                        <span style={{ fontSize: 10, fontWeight: 700, color: G, textTransform: "uppercase" }}>Knowledge Check</span>
                        <strong style={{ display: "block", fontSize: 13, color: TEXT, marginTop: 4 }}>{m.assessment.quiz_title || "Milestone Quiz"}</strong>
                      </div>
                      <Button
                        onClick={() => {
                          setActiveQuiz(m.assessment);
                          setQuizAnswers({});
                          setQuizSubmitted(false);
                          setQuizScore(0);
                        }}
                        style={{
                          background: `linear-gradient(135deg, ${G}, ${G2})`,
                          color: "#000",
                          fontSize: 12,
                          fontWeight: 800,
                          padding: "8px 16px"
                        }}
                      >
                        📝 Take Quiz
                      </Button>
                    </div>
                  )}
                </Card>
              );
            })()}

            {/* AI RESCHEDULER PANEL */}
            {(!isMobile || activeMobileTab === "coach") && (
              <Card style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div>
                  <h3 style={{ fontSize: 14, fontWeight: 800, color: TEXT }}>🧠 Adaptive Copilot Chat</h3>
                  <p style={{ color: MUTED, fontSize: 12, marginTop: 2 }}>Tell the coach to re-plan (e.g. "I only have 30 minutes today" or "I missed a week, reschedule").</p>
                </div>

                <div style={{ display: "flex", gap: 10 }}>
                  <input
                    type="text"
                    placeholder="e.g. Reduce daily time commitment to 30 mins..."
                    value={rescheduleInput}
                    onChange={e => setRescheduleInput(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && handleReschedule()}
                    style={{
                      flex: 1,
                      padding: "10px 14px",
                      borderRadius: 10,
                      border: `1px solid ${BORDER}`,
                      background: SURFACE2,
                      color: TEXT,
                      fontSize: 13,
                      outline: "none"
                    }}
                  />
                  <Button onClick={handleReschedule} disabled={rescheduling} style={{ flexShrink: 0, padding: "0 16px" }}>
                    {rescheduling ? "Adapting..." : "Re-Plan"}
                  </Button>
                </div>
              </Card>
            )}
          </div>
          )}
        </div>
      )}

      {/* ── INTERACTIVE MC QUIZ MODAL ── */}
      {activeQuiz && (
        <div style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0, 0, 0, 0.85)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 1000,
          padding: 16
        }}>
          <Card style={{
            maxWidth: 600,
            width: "100%",
            padding: 24,
            maxHeight: "90vh",
            overflowY: "auto",
            display: "flex",
            flexDirection: "column",
            gap: 20,
            border: `1px solid ${G}66`,
            boxShadow: `0 0 30px ${G}22`
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: `1px solid ${BORDER}44`, paddingBottom: 14 }}>
              <div>
                <span style={{ fontSize: 10, fontWeight: 700, color: G, textTransform: "uppercase" }}>Assessment Module</span>
                <h3 style={{ fontSize: 16, fontWeight: 800, color: TEXT, marginTop: 4 }}>{activeQuiz.quiz_title}</h3>
              </div>
              <button
                onClick={handleCloseQuiz}
                style={{ background: "none", border: "none", color: MUTED, fontSize: 18, cursor: "pointer", fontWeight: "bold" }}
              >
                ✕
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              {activeQuiz.questions.map((q, qIdx) => {
                const selectedOpt = quizAnswers[qIdx];
                return (
                  <div key={qIdx} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    <strong style={{ fontSize: 13, color: TEXT }}>Q{qIdx + 1}. {q.question_text}</strong>
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      {q.options.map((opt, optIdx) => {
                        const isSelected = selectedOpt === optIdx;
                        let optBg = SURFACE2;
                        let optBorder = `1px solid ${BORDER}44`;
                        let optColor = TEXT;

                        if (isSelected) {
                          optBg = `${G}0d`;
                          optBorder = `1px solid ${G}`;
                          optColor = G;
                        }

                        if (quizSubmitted) {
                          if (optIdx === q.correct_index) {
                            optBg = "#10b98122";
                            optBorder = "1px solid #10b981";
                            optColor = "#10b981";
                          } else if (isSelected) {
                            optBg = "#ef444422";
                            optBorder = "1px solid #ef4444";
                            optColor = "#ef4444";
                          }
                        }

                        return (
                          <div
                            key={optIdx}
                            onClick={() => handleSelectOption(qIdx, optIdx)}
                            style={{
                              padding: 12,
                              borderRadius: 10,
                              background: optBg,
                              border: optBorder,
                              color: optColor,
                              fontSize: 12,
                              cursor: quizSubmitted ? "default" : "pointer",
                              transition: "all 0.2s ease",
                              display: "flex",
                              alignItems: "center",
                              gap: 10
                            }}
                          >
                            <div style={{
                              width: 16,
                              height: 16,
                              borderRadius: "50%",
                              border: isSelected ? `5px solid ${quizSubmitted ? (optIdx === q.correct_index ? "#10b981" : "#ef4444") : G}` : `1px solid ${BORDER}`,
                              background: isSelected ? "transparent" : SURFACE
                            }} />
                            {opt}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Grading Results */}
            {quizSubmitted && (
              <div style={{
                padding: 16,
                borderRadius: 12,
                background: quizScore === activeQuiz.questions.length ? "#10b98111" : "#ef444411",
                border: quizScore === activeQuiz.questions.length ? "1px solid #10b98144" : "1px solid #ef444444",
                textAlign: "center"
              }}>
                <strong style={{ display: "block", color: quizScore === activeQuiz.questions.length ? "#10b981" : "#ef4444", fontSize: 13 }}>
                  {quizScore === activeQuiz.questions.length ? "🎉 Perfect Score! Passed!" : "❌ Attempt Graded"}
                </strong>
                <span style={{ fontSize: 11, color: MUTED, marginTop: 4, display: "block" }}>
                  You scored {quizScore} out of {activeQuiz.questions.length} questions correctly.
                </span>
              </div>
            )}

            <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
              <Button onClick={handleCloseQuiz} variant="outline" style={{ flex: 1 }}>Close</Button>
              {!quizSubmitted ? (
                <Button
                  onClick={handleSubmitQuiz}
                  disabled={Object.keys(quizAnswers).length < activeQuiz.questions.length}
                  style={{
                    flex: 1,
                    background: `linear-gradient(135deg, ${G}, ${G2})`,
                    color: "#000",
                    fontWeight: 800
                  }}
                >
                  Grade Test
                </Button>
              ) : (
                quizScore !== activeQuiz.questions.length && (
                  <Button
                    onClick={() => {
                      setQuizSubmitted(false);
                      setQuizAnswers({});
                      setQuizScore(0);
                    }}
                    style={{ flex: 1 }}
                  >
                    Retry Assessment
                  </Button>
                )
              )}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
