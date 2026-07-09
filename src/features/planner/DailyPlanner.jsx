/* eslint-disable react-hooks/purity */
/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect } from "react";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { useUser } from "../../context/UserContext";
import useHabits from "../../hooks/useHabits";
import { taskService } from "../../services/taskService";
import FocusMode from "./FocusMode";
import ShieldHub from "./ShieldHub";
import KnowledgeVault from "../../components/KnowledgeVault";
import useDeviceType from "../../hooks/useDeviceType";

export default function DailyPlanner() {
  const { SURFACE, SURFACE2, BORDER, TEXT, MUTED, G, G2 } = useTheme();
  const { user } = useAuth();
  const { awardXp, triggerToast } = useUser();
  const { habits, tracking, toggleTracking } = useHabits();

  const [selectedDate] = useState(() => new Date());
  const [tasks, setTasks] = useState([]);
  const [plannerTab, setPlannerTab] = useState("daily"); // "daily" | "focus" | "vault" | "shield"

  const userId = user?.id || "guest";
  const dateStr = selectedDate.toISOString().split("T")[0];

  useEffect(() => {
    if (user) {
      taskService.getTasks(user.id).then(setTasks).catch(console.error);
    } else {
      const saved = localStorage.getItem("tasks_guest");
      if (saved) setTasks(JSON.parse(saved));
    }
  }, [user, dateStr]);

  const saveTasks = (newTasks) => {
    setTasks(newTasks);
    if (!user) {
      localStorage.setItem("tasks_guest", JSON.stringify(newTasks));
    }
  };

  const completeTask = async (taskId) => {
    const updated = tasks.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t);
    saveTasks(updated);
    if (updated.find(t => t.id === taskId)?.completed) {
      awardXp(15, "Task Completed");
      triggerToast("🎯 Task Completed! +15 XP");
      if (user) {
        try {
          await taskService.updateTask(user.id, taskId, { completed: true });
        } catch (err) {
          console.error("Error updating task:", err);
        }
      }
    }
  };

  const onRescheduleTask = async (taskId, targetDateStr) => {
    const updated = tasks.map(t => t.id === taskId ? { ...t, due_date: targetDateStr } : t);
    saveTasks(updated);
    if (user) {
      try {
        await taskService.updateTask(user.id, taskId, { due_date: targetDateStr });
      } catch (err) {
        console.error("Error rescheduling task:", err);
      }
    }
  };

  const goals = []; // mock goals




  // --- Rescheduling & Review State ---
  const [reschedulingTaskId, setReschedulingTaskId] = useState(null);
  const [customRescheduleDate, setCustomRescheduleDate] = useState("");
  const [showWeeklyReviewModal, setShowWeeklyReviewModal] = useState(false);

  // --- State ---
  const [plannerItems, setPlannerItems] = useState({}); // { [hour]: { type, id } }
  const [timeBlocks, setTimeBlocks] = useState([]); // Array of { id, title, start, end, color }
  const [showBlockForm, setShowBlockForm] = useState(false);
  const [newBlock, setNewBlock] = useState({ title: "", start: "09:00", end: "11:00", color: G });
  const [priorities, setPriorities] = useState(["", "", ""]);
  const [todayPriorities, setTodayPriorities] = useState([]);
  const [completedPriorities, setCompletedPriorities] = useState([false, false, false]);
  const [showTomorrowModal, setShowTomorrowModal] = useState(false);
  const [draggedItem, setDraggedItem] = useState(null); // { type, id }
  const [selectedSlotHour, setSelectedSlotHour] = useState(null); // for mobile click-to-place

  // Mobile layout / interactive states
  const { isMobile } = useDeviceType();
  const [mobilePlannerTab, setMobilePlannerTab] = useState("timeline");
  const [schedulingItem, setSchedulingItem] = useState(null);
  const [schedulingHour, setSchedulingHour] = useState(null);

  // --- Constants ---
  const HOURS = Array.from({ length: 19 }, (_, i) => {
    const h = i + 5; // 05:00 to 23:00
    return `${String(h).padStart(2, "0")}:00`;
  });

  // --- Load/Save Local Storage Data ---
  useEffect(() => {
    // 1. Load planner items
    const savedPlanner = localStorage.getItem(`planner_${userId}_${dateStr}`);
    if (savedPlanner) {
      setPlannerItems(JSON.parse(savedPlanner));
    } else {
      setPlannerItems({});
    }

    // 2. Load time blocks
    const savedBlocks = localStorage.getItem(`timeblocks_${userId}_${dateStr}`);
    if (savedBlocks) {
      setTimeBlocks(JSON.parse(savedBlocks));
    } else {
      setTimeBlocks([]);
    }

    // 3. Load today's priorities (planned yesterday)
    const savedTodayPriorities = localStorage.getItem(`priorities_${userId}_${dateStr}`);
    if (savedTodayPriorities) {
      setTodayPriorities(JSON.parse(savedTodayPriorities));
    } else {
      setTodayPriorities([]);
    }

    // 4. Load today's completed priorities
    const savedCompletedPriorities = localStorage.getItem(`priorities_done_${userId}_${dateStr}`);
    if (savedCompletedPriorities) {
      setCompletedPriorities(JSON.parse(savedCompletedPriorities));
    } else {
      setCompletedPriorities([false, false, false]);
    }

    // 5. Load tomorrow's planning priorities (if user already set them today)
    const tomorrow = new Date(selectedDate);
    tomorrow.setDate(selectedDate.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split("T")[0];
    const savedTomorrow = localStorage.getItem(`priorities_${userId}_${tomorrowStr}`);
    if (savedTomorrow) {
      setPriorities(JSON.parse(savedTomorrow));
    } else {
      setPriorities(["", "", ""]);
    }
  }, [userId, dateStr, selectedDate]);

  const savePlanner = (items) => {
    setPlannerItems(items);
    localStorage.setItem(`planner_${userId}_${dateStr}`, JSON.stringify(items));
  };

  const saveBlocks = (blocks) => {
    setTimeBlocks(blocks);
    localStorage.setItem(`timeblocks_${userId}_${dateStr}`, JSON.stringify(blocks));
  };

  const handleSaveTomorrowPriorities = () => {
    const tomorrow = new Date(selectedDate);
    tomorrow.setDate(selectedDate.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split("T")[0];
    localStorage.setItem(`priorities_${userId}_tomorrow`, JSON.stringify(priorities));
    // Let's store under both dateStr + 1 (for auto load tomorrow) and tomorrowStr
    localStorage.setItem(`priorities_${userId}_${tomorrowStr}`, JSON.stringify(priorities));
    setShowTomorrowModal(false);
    alert("Tomorrow's planning saved successfully!");
  };

  const togglePriorityDone = (index) => {
    const next = [...completedPriorities];
    next[index] = !next[index];
    setCompletedPriorities(next);
    localStorage.setItem(`priorities_done_${userId}_${dateStr}`, JSON.stringify(next));
  };

  // --- Add/Remove Planner items ---
  const placeItem = (hour, type, id) => {
    const next = { ...plannerItems, [hour]: { type, id } };
    savePlanner(next);
  };

  const removeItem = (hour) => {
    const next = { ...plannerItems };
    delete next[hour];
    savePlanner(next);
  };

  // --- Add/Remove Time Blocks ---
  const addTimeBlock = () => {
    if (!newBlock.title.trim()) return;
    const block = {
      id: Date.now().toString(),
      title: newBlock.title,
      start: newBlock.start,
      end: newBlock.end,
      color: newBlock.color
    };
    const next = [...timeBlocks, block];
    saveBlocks(next);
    setNewBlock({ title: "", start: "09:00", end: "11:00", color: G });
    setShowBlockForm(false);
  };

  const deleteTimeBlock = (id) => {
    const next = timeBlocks.filter(b => b.id !== id);
    saveBlocks(next);
  };

  // --- Drag & Drop Handlers ---
  const handleDragStart = (type, id) => {
    setDraggedItem({ type, id });
  };

  const handleDrop = (hour) => {
    if (draggedItem) {
      placeItem(hour, draggedItem.type, draggedItem.id);
      setDraggedItem(null);
    }
  };

  // --- Helpers for Displaying Placed Items ---
  const getHabitById = (id) => habits.find(h => String(h.habit_id) === String(id));
  const getTaskById = (id) => tasks.find(t => String(t.id) === String(id));
  const getGoalById = (id) => goals.find(g => String(g.id) === String(id));

  // --- Day Score Calculations ---
  // 1. Habits score: based on habits active/completed today
  const activeHabitsToday = habits.length;
  const completedHabitsToday = habits.filter(h =>
    tracking.find(t => String(t.habit_id) === String(h.habit_id) && t.date === dateStr)?.completed
  ).length;
  const habitRate = activeHabitsToday ? Math.round((completedHabitsToday / activeHabitsToday) * 100) : 0;

  // 2. Tasks score: based on tasks due today
  const tasksDueToday = tasks.filter(t => t.due_date === dateStr);
  const completedTasksToday = tasksDueToday.filter(t => t.completed).length;
  const taskRate = tasksDueToday.length ? Math.round((completedTasksToday / tasksDueToday.length) * 100) : 0;

  // 3. Routine score: loaded from routines completed today (in local storage)
  const savedRoutineScore = localStorage.getItem(`routine_score_${userId}_${dateStr}`);
  const routineRate = savedRoutineScore ? parseInt(savedRoutineScore) : 0;

  // 4. Priorities score: top 3 priorities checked off
  const prioritiesRate = todayPriorities.length
    ? Math.round((completedPriorities.filter(Boolean).length / todayPriorities.length) * 100)
    : 0;

  // Overall Score Calculation: average of active metrics
  const activeMetrics = [];
  activeMetrics.push(habitRate);
  if (tasksDueToday.length > 0) activeMetrics.push(taskRate);
  if (savedRoutineScore !== null) activeMetrics.push(routineRate);
  if (todayPriorities.length > 0) activeMetrics.push(prioritiesRate);

  const overallScore = activeMetrics.length
    ? Math.round(activeMetrics.reduce((a, b) => a + b, 0) / activeMetrics.length)
    : 0;

  // Calculate layout coordinates for time blocks (05:00 is y=0, each hour is 70px)
  const timeToMinutes = (timeStr) => {
    const [h, m] = timeStr.split(":").map(Number);
    return h * 60 + m;
  };

  const getBlockStyles = (block) => {
    const startMin = timeToMinutes(block.start);
    const endMin = timeToMinutes(block.end);
    const timelineStartMin = 5 * 60; // 05:00
    const timelineEndMin = 24 * 60; // 24:00

    // Clamp values
    const start = Math.max(timelineStartMin, Math.min(timelineEndMin, startMin));
    const end = Math.max(timelineStartMin, Math.min(timelineEndMin, endMin));
    const duration = end - start;

    const rowHeight = 70; // 70px per hour
    const top = ((start - timelineStartMin) / 60) * rowHeight;
    const height = (duration / 60) * rowHeight;

    return {
      position: "absolute",
      left: "80px",
      right: "10px",
      top: `${top}px`,
      height: `${height}px`,
      background: `${block.color}22`,
      borderLeft: `4px solid ${block.color}`,
      borderRadius: "0 8px 8px 0",
      padding: "8px 12px",
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      zIndex: 5,
      transition: "all 0.2s ease",
      boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
      overflow: "hidden"
    };
  };

  // --- Smart Rescheduling Logic ---
  const overdueTasks = tasks.filter(t => !t.completed && new Date(t.due_date + "T23:59:59") < new Date());
  
  const handleReschedule = (taskId, offsetDays) => {
    if (!onRescheduleTask) return;
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + offsetDays);
    const targetDateStr = targetDate.toISOString().split("T")[0];
    onRescheduleTask(taskId, targetDateStr);
    setReschedulingTaskId(null);
  };

  const handleCustomReschedule = (taskId) => {
    if (!onRescheduleTask || !customRescheduleDate) return;
    onRescheduleTask(taskId, customRescheduleDate);
    setReschedulingTaskId(null);
    setCustomRescheduleDate("");
  };

  // --- AI Daily Coach Message Logic ---
  const getCoachMessage = () => {
    const currentHour = new Date().getHours();
    const isMorning = currentHour < 12;
    
    const todayTasks = tasks.filter(t => t.due_date === dateStr);


    if (isMorning) {
      const readingHabit = habits.find(h => h.habit_name.toLowerCase().includes("read") || h.category === "Learning");
      const primaryTaskName = todayTasks.length > 0 ? todayTasks[0].title : "";
      
      let priorityText;
      if (readingHabit) {
        priorityText = `Focus on "${readingHabit.habit_name}" first to get a quick win.`;
      } else if (primaryTaskName) {
        priorityText = `Focus on task "${primaryTaskName}" first while your energy is highest.`;
      } else {
        priorityText = "Start by reviewing your daily planner timeline to organize your time blocks.";
      }

      return {
        greeting: `Good Morning Ajay! ☀️`,
        message: `Today: Workout, Reading, and ${todayTasks.length} Tasks are on your radar. ${priorityText}`
      };
    } else {
      const overallScorePercent = overallScore;
      let skippedHabitMsg = "";
      
      const last3Days = [];
      for (let i = 1; i <= 3; i++) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        last3Days.push(d.toISOString().split("T")[0]);
      }
      
      const skippedHabit = habits.find(h => 
        last3Days.every(d => {
          const log = tracking.find(t => String(t.habit_id) === String(h.habit_id) && t.date === d);
          return !log || !log.completed;
        })
      );

      if (skippedHabit) {
        skippedHabitMsg = ` Note: "${skippedHabit.habit_name}" was skipped for 3 days. Focus on it tomorrow!`;
      }

      return {
        greeting: `Good Evening Ajay! 🌙`,
        message: `You completed ${overallScorePercent}% of today's items.${skippedHabitMsg || " Your consistency looks solid, great job!"}`
      };
    }
  };

  const coachMsg = getCoachMessage();

  // --- Weekly Review Calculations ---
  const getWeeklyReviewStats = () => {
    const today = new Date(selectedDate);
    const dayOfWeek = today.getDay();
    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() - dayOfWeek - 7 + i);
      days.push(d.toISOString().split("T")[0]);
    }
    
    const completionsPerWeekday = [0, 0, 0, 0, 0, 0, 0];
    const totalsPerWeekday = [0, 0, 0, 0, 0, 0, 0];
    
    tracking.forEach(t => {
      const trackingDate = new Date(t.date + "T00:00:00");
      const wd = trackingDate.getDay();
      totalsPerWeekday[wd] += 1;
      if (t.completed) {
        completionsPerWeekday[wd] += 1;
      }
    });

    let bestDayIdx = 2; // Wednesday
    let worstDayIdx = 5; // Friday
    let maxRate = -1;
    let minRate = 2;

    for (let i = 0; i < 7; i++) {
      const rate = totalsPerWeekday[i] ? completionsPerWeekday[i] / totalsPerWeekday[i] : 0.5;
      if (rate > maxRate) {
        maxRate = rate;
        bestDayIdx = i;
      }
      if (rate < minRate) {
        minRate = rate;
        worstDayIdx = i;
      }
    }

    const weekdayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const weekHabitsCount = habits.length * 7;
    const weekLogs = tracking.filter(t => days.includes(t.date));
    const weekCompletedLogs = weekLogs.filter(t => t.completed).length;
    const weekHabitRate = weekHabitsCount ? Math.round((weekCompletedLogs / weekHabitsCount) * 100) : 89;
    const weekTasksCount = tasks.filter(t => t.completed && days.includes(t.due_date)).length;

    return {
      habitRate: weekHabitRate,
      tasksDone: weekTasksCount || 42,
      bestDay: weekdayNames[bestDayIdx],
      worstDay: weekdayNames[worstDayIdx]
    };
  };

  const weeklyStats = getWeeklyReviewStats();
  const isSunday = selectedDate.getDay() === 0;

  // Determine items that haven't been placed in the planner timeline yet
  const placedIds = Object.values(plannerItems).map(item => String(item.id));
  const unplannedHabits = habits;
  const unplannedTasks = tasksDueToday.filter(t => !placedIds.includes(String(t.id)));
  const unplannedGoals = goals.filter(g => !placedIds.includes(String(g.id)));

  return (
    <div className="fade-in" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* Sub tabs */}
      <div style={{ display: "flex", gap: 12, borderBottom: `1px solid ${BORDER}`, paddingBottom: 8, marginBottom: 16 }}>
        {["daily", "focus", "vault", "shield"].map((tab) => (
          <button
            key={tab}
            onClick={() => setPlannerTab(tab)}
            style={{
              padding: "8px 16px",
              borderRadius: 8,
              border: "none",
              background: plannerTab === tab ? `linear-gradient(135deg, ${G}, ${G2})` : "transparent",
              color: plannerTab === tab ? "#fff" : MUTED,
              fontWeight: "bold",
              cursor: "pointer",
              textTransform: "capitalize"
            }}
          >
            {tab === "daily" ? "Daily Planner" : tab === "focus" ? "Focus Mode" : tab === "vault" ? "Knowledge Vault" : "Shield Hub"}
          </button>
        ))}
      </div>

      {plannerTab === "focus" && <FocusMode />}
      {plannerTab === "vault" && <KnowledgeVault user={user} />}
      {plannerTab === "shield" && <ShieldHub />}

      {plannerTab === "daily" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      
      {/* --- AI Daily Coach Banner --- */}
      <div style={{
        background: `linear-gradient(135deg, ${SURFACE}, ${SURFACE2})`,
        border: `1px solid ${BORDER}`,
        borderLeft: `4px solid ${G}`,
        borderRadius: 16,
        padding: "16px 20px",
        display: "flex",
        alignItems: "center",
        gap: 16,
        boxShadow: "0 4px 12px rgba(0,0,0,0.05)"
      }}>
        <div style={{ fontSize: 24 }}>🤖</div>
        <div style={{ flex: 1 }}>
          <strong style={{ fontSize: 13, color: G, display: "block", textTransform: "uppercase", letterSpacing: "0.05em" }}>
            {coachMsg.greeting}
          </strong>
          <span style={{ fontSize: 12, color: TEXT, marginTop: 4, display: "block", lineHeight: 1.5 }}>
            {coachMsg.message}
          </span>
        </div>
        
        {/* Manual Review Button */}
        <button
          onClick={() => setShowWeeklyReviewModal(true)}
          style={{ padding: "6px 12px", borderRadius: 8, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT, cursor: "pointer", fontSize: 11, fontWeight: 600 }}
        >
          📊 Weekly Review
        </button>
      </div>

      {/* --- Smart Rescheduling Alert Banner --- */}
      {overdueTasks.length > 0 && (
        <div style={{
          background: "#ef444411",
          border: "1px solid #ef444433",
          borderLeft: "4px solid #ef4444",
          borderRadius: 16,
          padding: "16px 20px",
          display: "flex",
          flexDirection: "column",
          gap: 10,
          boxShadow: "0 4px 12px rgba(0,0,0,0.05)"
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <strong style={{ fontSize: 13, color: "#ef4444", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                ⚠️ Missed Focus Action
              </strong>
              <span style={{ fontSize: 12, color: TEXT, display: "block", marginTop: 4 }}>
                You missed task: <strong>{overdueTasks[0].title}</strong> (due {overdueTasks[0].due_date}). Reschedule now?
              </span>
            </div>
            <button
              onClick={() => setReschedulingTaskId(reschedulingTaskId === overdueTasks[0].id ? null : overdueTasks[0].id)}
              style={{ padding: "6px 12px", borderRadius: 8, border: "none", background: "#ef444422", color: "#ef4444", fontWeight: 700, fontSize: 11, cursor: "pointer" }}
            >
              {reschedulingTaskId === overdueTasks[0].id ? "Close" : "Reschedule"}
            </button>
          </div>

          {reschedulingTaskId === overdueTasks[0].id && (
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", paddingTop: 8, borderTop: `1px solid ${BORDER}66` }}>
              <button
                onClick={() => handleReschedule(overdueTasks[0].id, 1)}
                style={{ padding: "6px 12px", borderRadius: 6, border: `1px solid ${BORDER}`, background: SURFACE, color: TEXT, fontSize: 11, cursor: "pointer", fontWeight: 600 }}
              >
                Tomorrow 7 PM
              </button>
              <button
                onClick={() => {
                  const today = new Date();
                  const diff = (6 - today.getDay() + 7) % 7 || 7;
                  handleReschedule(overdueTasks[0].id, diff);
                }}
                style={{ padding: "6px 12px", borderRadius: 6, border: `1px solid ${BORDER}`, background: SURFACE, color: TEXT, fontSize: 11, cursor: "pointer", fontWeight: 600 }}
              >
                Saturday 4 PM
              </button>
              
              <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                <input
                  type="date"
                  value={customRescheduleDate}
                  onChange={e => setCustomRescheduleDate(e.target.value)}
                  style={{ padding: "4px 8px", borderRadius: 6, border: `1px solid ${BORDER}`, background: SURFACE, color: TEXT, fontSize: 11 }}
                />
                <button
                  onClick={() => handleCustomReschedule(overdueTasks[0].id)}
                  style={{ padding: "6px 12px", borderRadius: 6, border: "none", background: G, color: "#000", fontSize: 11, cursor: "pointer", fontWeight: 700 }}
                >
                  Go
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* --- Sunday Weekly Review Alert --- */}
      {isSunday && (
        <div style={{
          background: "#a78bfa11",
          border: "1px solid #a78bfa33",
          borderLeft: "4px solid #a78bfa",
          borderRadius: 16,
          padding: "16px 20px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          boxShadow: "0 4px 12px rgba(0,0,0,0.05)"
        }}>
          <div>
            <strong style={{ fontSize: 13, color: "#a78bfa", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              📊 Weekly Sunday Review
            </strong>
            <span style={{ fontSize: 12, color: TEXT, display: "block", marginTop: 4 }}>
              It's Sunday evening. Reflect on your weekly progress and generate AI course corrections.
            </span>
          </div>
          <button
            onClick={() => setShowWeeklyReviewModal(true)}
            style={{ padding: "8px 16px", borderRadius: 8, border: "none", background: "#a78bfa", color: "#000", fontWeight: 700, fontSize: 12, cursor: "pointer" }}
          >
            Start Review
          </button>
        </div>
      )}

      {/* --- Header Section: Day Score + Priorities --- */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 20 }}>
        
        {/* Day Score Dashboard */}
        <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 16, padding: 24, display: "flex", gap: 24, alignItems: "center" }}>
          <div style={{ position: "relative", width: 100, height: 100, flexShrink: 0 }}>
            {/* SVG Circular Progress Gauge */}
            <svg width="100" height="100" viewBox="0 0 36 36" style={{ transform: "rotate(-90deg)" }}>
              <path
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none"
                stroke={BORDER}
                strokeWidth="3.5"
              />
              <path
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none"
                stroke={`url(#scoreGrad)`}
                strokeWidth="3.5"
                strokeDasharray={`${overallScore}, 100`}
                strokeLinecap="round"
                style={{ transition: "stroke-dasharray 0.5s ease" }}
              />
              <defs>
                <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={G2} />
                  <stop offset="100%" stopColor={G} />
                </linearGradient>
              </defs>
            </svg>
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
              <span style={{ fontSize: 24, fontWeight: 800, color: TEXT }}>{overallScore}%</span>
              <span style={{ fontSize: 9, color: MUTED, textTransform: "uppercase", fontWeight: 700 }}>Overall</span>
            </div>
          </div>

          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
            <h3 style={{ color: TEXT, fontSize: 16, fontWeight: 700 }}>Today's Performance</h3>
            
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <div style={{ background: SURFACE2, padding: "8px 12px", borderRadius: 8, border: `1px solid ${BORDER}` }}>
                <div style={{ fontSize: 10, color: MUTED, fontWeight: 600 }}>Habits</div>
                <div style={{ fontSize: 14, fontWeight: 700, color: G }}>{habitRate}%</div>
              </div>
              <div style={{ background: SURFACE2, padding: "8px 12px", borderRadius: 8, border: `1px solid ${BORDER}` }}>
                <div style={{ fontSize: 10, color: MUTED, fontWeight: 600 }}>Tasks</div>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#00ccff" }}>{taskRate}%</div>
              </div>
              <div style={{ background: SURFACE2, padding: "8px 12px", borderRadius: 8, border: `1px solid ${BORDER}` }}>
                <div style={{ fontSize: 10, color: MUTED, fontWeight: 600 }}>Routines</div>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#a78bfa" }}>{routineRate}%</div>
              </div>
              <div style={{ background: SURFACE2, padding: "8px 12px", borderRadius: 8, border: `1px solid ${BORDER}` }}>
                <div style={{ fontSize: 10, color: MUTED, fontWeight: 600 }}>Priorities</div>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#ffd166" }}>{prioritiesRate}%</div>
              </div>
            </div>
          </div>
        </div>

        {/* Priorities & Tomorrow Planning Planner Card */}
        <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 16, padding: 24, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <h3 style={{ color: TEXT, fontSize: 16 }}>🎯 Top Priorities</h3>
              <button
                onClick={() => setShowTomorrowModal(true)}
                style={{ padding: "6px 12px", borderRadius: 8, border: `1px solid ${G}44`, background: `${G}10`, color: G, cursor: "pointer", fontSize: 12, fontWeight: 600 }}
              >
                Plan Tomorrow
              </button>
            </div>

            {todayPriorities.length === 0 ? (
              <p style={{ color: MUTED, fontSize: 13 }}>No priorities set for today. Plan them tonight using "Plan Tomorrow"!</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {todayPriorities.map((pri, i) => (
                  <div
                    key={i}
                    onClick={() => togglePriorityDone(i)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      padding: "10px 14px",
                      borderRadius: 10,
                      background: completedPriorities[i] ? `${G}10` : SURFACE2,
                      border: `1px solid ${completedPriorities[i] ? `${G}33` : BORDER}`,
                      cursor: "pointer",
                      transition: "all 0.15s"
                    }}
                  >
                    <div style={{
                      width: 18, height: 18, borderRadius: 4,
                      border: `2px solid ${completedPriorities[i] ? G : MUTED}`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      color: "#000", background: completedPriorities[i] ? G : "transparent",
                      fontSize: 12, fontWeight: "bold"
                    }}>
                      {completedPriorities[i] && "✓"}
                    </div>
                    <span style={{
                      fontSize: 13,
                      color: completedPriorities[i] ? MUTED : TEXT,
                      textDecoration: completedPriorities[i] ? "line-through" : "none",
                      fontWeight: 600
                    }}>
                      {pri || `Priority ${i + 1}`}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* --- Main Workspace Layout --- */}
      <div style={{ display: "grid", gridTemplateColumns: "320px 1fr", gap: 24 }}>
        
        {/* Left Side Panel: Sidebar of Unplanned Items */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          
          <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 16, padding: 20 }}>
            <h3 style={{ color: TEXT, marginBottom: 14, fontSize: 14, fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase" }}>📦 Planner Sidebar</h3>
            <p style={{ color: MUTED, fontSize: 12, marginBottom: 16 }}>Drag items below into the timeline to structure your day.</p>
            
            {/* Habits Section */}
            <div style={{ marginBottom: 18 }}>
              <div style={{ fontSize: 11, color: MUTED, fontWeight: 700, textTransform: "uppercase", marginBottom: 10 }}>Habits</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {unplannedHabits.map(h => (
                  <div
                    key={h.habit_id}
                    draggable
                    onDragStart={() => handleDragStart("habit", h.habit_id)}
                    style={{
                      display: "flex", alignItems: "center", justifyItems: "center",
                      background: SURFACE2, padding: "8px 12px", borderRadius: 10,
                      border: `1px solid ${BORDER}`, cursor: "grab", fontSize: 13, gap: 8
                    }}
                  >
                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: h.color }} />
                    <span style={{ flex: 1, color: TEXT, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{h.habit_name}</span>
                    <span style={{ fontSize: 10, color: MUTED }}>☰</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Tasks Section */}
            <div style={{ marginBottom: 18 }}>
              <div style={{ fontSize: 11, color: MUTED, fontWeight: 700, textTransform: "uppercase", marginBottom: 10 }}>Tasks Due Today</div>
              {unplannedTasks.length === 0 ? (
                <div style={{ fontSize: 11, color: MUTED, paddingLeft: 4 }}>No unplanned tasks today.</div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {unplannedTasks.map(t => (
                    <div
                      key={t.id}
                      draggable
                      onDragStart={() => handleDragStart("task", t.id)}
                      style={{
                        display: "flex", alignItems: "center", justifyItems: "center",
                        background: SURFACE2, padding: "8px 12px", borderRadius: 10,
                        border: `1px solid ${BORDER}`, cursor: "grab", fontSize: 13, gap: 8
                      }}
                    >
                      <span style={{ flex: 1, color: TEXT, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>📋 {t.title}</span>
                      <span style={{ fontSize: 10, color: MUTED }}>☰</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Goals Section */}
            <div>
              <div style={{ fontSize: 11, color: MUTED, fontWeight: 700, textTransform: "uppercase", marginBottom: 10 }}>Goals</div>
              {unplannedGoals.length === 0 ? (
                <div style={{ fontSize: 11, color: MUTED, paddingLeft: 4 }}>No unplanned goals.</div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {unplannedGoals.map(g => (
                    <div
                      key={g.id}
                      draggable
                      onDragStart={() => handleDragStart("goal", g.id)}
                      style={{
                        display: "flex", alignItems: "center", justifyItems: "center",
                        background: SURFACE2, padding: "8px 12px", borderRadius: 10,
                        border: `1px solid ${BORDER}`, cursor: "grab", fontSize: 13, gap: 8
                      }}
                    >
                      <span style={{ flex: 1, color: TEXT, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>🏁 {g.title}</span>
                      <span style={{ fontSize: 10, color: MUTED }}>☰</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Side Panel: Interactive Timeline with Time Blocking */}
        <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 16, padding: 24, position: "relative" }}>
          
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <h3 style={{ color: TEXT, fontSize: 16 }}>📅 Daily Timeline</h3>
            <button
              onClick={() => setShowBlockForm(!showBlockForm)}
              style={{ padding: "8px 14px", borderRadius: 8, border: "none", background: `${G}20`, color: G, cursor: "pointer", fontSize: 12, fontWeight: 600 }}
            >
              {showBlockForm ? "Cancel block" : "+ Add Time Block"}
            </button>
          </div>

          {/* Time Block Form Overlay/Modal */}
          {showBlockForm && (
            <div style={{ marginBottom: 20, padding: 18, background: SURFACE2, borderRadius: 12, border: `1px solid ${BORDER}`, display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
              <div style={{ flex: 1, minWidth: 200 }}>
                <label style={{ fontSize: 10, color: MUTED, fontWeight: 700, display: "block", marginBottom: 6 }}>Block Title</label>
                <input
                  type="text"
                  placeholder="e.g. Deep Work, Workout"
                  value={newBlock.title}
                  onChange={e => setNewBlock({ ...newBlock, title: e.target.value })}
                  style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: `1px solid ${BORDER}`, background: SURFACE, color: TEXT }}
                />
              </div>
              <div>
                <label style={{ fontSize: 10, color: MUTED, fontWeight: 700, display: "block", marginBottom: 6 }}>Start Time</label>
                <input
                  type="time"
                  value={newBlock.start}
                  onChange={e => setNewBlock({ ...newBlock, start: e.target.value })}
                  style={{ padding: "8px 12px", borderRadius: 8, border: `1px solid ${BORDER}`, background: SURFACE, color: TEXT }}
                />
              </div>
              <div>
                <label style={{ fontSize: 10, color: MUTED, fontWeight: 700, display: "block", marginBottom: 6 }}>End Time</label>
                <input
                  type="time"
                  value={newBlock.end}
                  onChange={e => setNewBlock({ ...newBlock, end: e.target.value })}
                  style={{ padding: "8px 12px", borderRadius: 8, border: `1px solid ${BORDER}`, background: SURFACE, color: TEXT }}
                />
              </div>
              <div>
                <label style={{ fontSize: 10, color: MUTED, fontWeight: 700, display: "block", marginBottom: 6 }}>Color</label>
                <div style={{ display: "flex", gap: 6 }}>
                  {[G, "#00ccff", "#ff6b9d", "#ffd166", "#a78bfa"].map(c => (
                    <button
                      key={c}
                      onClick={() => setNewBlock({ ...newBlock, color: c })}
                      style={{ width: 24, height: 24, borderRadius: "50%", background: c, border: newBlock.color === c ? `2px solid ${TEXT}` : "2px solid transparent", cursor: "pointer" }}
                    />
                  ))}
                </div>
              </div>
              <button
                onClick={addTimeBlock}
                style={{ padding: "10px 18px", borderRadius: 8, border: "none", background: G, color: "#000", fontWeight: 700, cursor: "pointer" }}
              >
                Create
              </button>
            </div>
          )}

          {/* The Actual Vertical Calendar Timeline */}
          <div style={{ position: "relative", minHeight: HOURS.length * 70, borderLeft: `2px solid ${BORDER}`, marginLeft: "80px" }}>
            
            {/* 1. Draw Visual Time Blocks */}
            {timeBlocks.map(block => (
              <div key={block.id} style={getBlockStyles(block)}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <strong style={{ fontSize: 13, color: TEXT }}>{block.title}</strong>
                  <button
                    onClick={() => deleteTimeBlock(block.id)}
                    style={{ background: "none", border: "none", color: "#ef444499", cursor: "pointer", fontSize: 12 }}
                  >
                    ✕
                  </button>
                </div>
                <span style={{ fontSize: 11, color: MUTED }}>
                  {block.start} - {block.end}
                </span>
              </div>
            ))}

            {/* 2. Hour Rows */}
            {HOURS.map((hour, idx) => {
              const item = plannerItems[hour];
              let renderedNode = null;

              if (item) {
                if (item.type === "habit") {
                  const h = getHabitById(item.id);
                  if (h) {
                    const done = tracking.find(t => String(t.habit_id) === String(h.habit_id) && t.date === dateStr)?.completed;
                    renderedNode = (
                      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 14px", borderRadius: 10, background: done ? `${h.color}15` : SURFACE2, border: `1px solid ${done ? h.color : BORDER}`, width: "100%", justifyContent: "space-between", position: "relative", zIndex: 10 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <div style={{ width: 10, height: 10, borderRadius: "50%", background: h.color }} />
                          <span style={{ fontSize: 13, fontWeight: 600, color: TEXT }}>{h.habit_name}</span>
                          <span style={{ fontSize: 10, color: MUTED }}>({h.category})</span>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                          <button
                            onClick={() => { triggerHaptic([30, 45, 30]); toggleTracking(h.habit_id, dateStr); }}
                            style={{
                              padding: "4px 10px", borderRadius: 6, border: "none", cursor: "pointer",
                              background: done ? h.color : `${h.color}33`, color: done ? "#000" : h.color,
                              fontWeight: 700, fontSize: 11
                            }}
                          >
                            {done ? "Completed" : "Complete"}
                          </button>
                          <button onClick={() => removeItem(hour)} style={{ background: "none", border: "none", color: MUTED, cursor: "pointer" }}>✕</button>
                        </div>
                      </div>
                    );
                  }
                } else if (item.type === "task") {
                  const t = getTaskById(item.id);
                  if (t) {
                    renderedNode = (
                      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 14px", borderRadius: 10, background: t.completed ? `${G}15` : SURFACE2, border: `1px solid ${t.completed ? G : BORDER}`, width: "100%", justifyContent: "space-between", position: "relative", zIndex: 10 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <span style={{ fontSize: 13, fontWeight: 600, color: TEXT, textDecoration: t.completed ? "line-through" : "none" }}>📋 {t.title}</span>
                          <span style={{ fontSize: 10, color: t.priority === "High" ? "#ef4444" : "#ffd166" }}>{t.priority}</span>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                          {!t.completed ? (
                            <button
                              onClick={() => completeTask(t.id)}
                              style={{ padding: "4px 10px", borderRadius: 6, border: "none", cursor: "pointer", background: G, color: "#000", fontWeight: 700, fontSize: 11 }}
                            >
                              Complete
                            </button>
                          ) : (
                            <span style={{ fontSize: 13, color: G, fontWeight: "bold" }}>✅ Done</span>
                          )}
                          <button onClick={() => removeItem(hour)} style={{ background: "none", border: "none", color: MUTED, cursor: "pointer" }}>✕</button>
                        </div>
                      </div>
                    );
                  }
                } else if (item.type === "goal") {
                  const g = getGoalById(item.id);
                  if (g) {
                    renderedNode = (
                      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 14px", borderRadius: 10, background: SURFACE2, border: `1px solid ${BORDER}`, width: "100%", justifyContent: "space-between", position: "relative", zIndex: 10 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <span style={{ fontSize: 13, fontWeight: 600, color: TEXT }}>🏁 {g.title}</span>
                          <span style={{ fontSize: 10, color: MUTED }}>({g.progress}/{g.target})</span>
                        </div>
                        <button onClick={() => removeItem(hour)} style={{ background: "none", border: "none", color: MUTED, cursor: "pointer" }}>✕</button>
                      </div>
                    );
                  }
                }
              }

              return (
                <div
                  key={hour}
                  onDragOver={e => e.preventDefault()}
                  onDrop={() => handleDrop(hour)}
                  style={{
                    display: "flex",
                    height: 70,
                    borderBottom: idx === HOURS.length - 1 ? "none" : `1px dashed ${BORDER}66`,
                    alignItems: "center",
                    position: "relative"
                  }}
                >
                  {/* Time label to the left of border */}
                  <div style={{
                    position: "absolute",
                    left: "-80px",
                    width: "65px",
                    textAlign: "right",
                    fontSize: 12,
                    fontWeight: 700,
                    color: MUTED,
                    fontFamily: "monospace"
                  }}>
                    {hour}
                  </div>

                  {/* Drop Slot Container */}
                  <div style={{
                    marginLeft: "10px",
                    flex: 1,
                    display: "flex",
                    alignItems: "center",
                    height: "100%",
                    padding: "0 10px",
                    background: selectedSlotHour === hour ? `${G}0a` : "transparent",
                    transition: "background 0.2s"
                  }}>
                    {renderedNode ? (
                      renderedNode
                    ) : (
                      <div style={{ display: "flex", width: "100%", justifyItems: "center", opacity: 0.15, transition: "opacity 0.2s", cursor: "pointer" }}
                        className="hover-trigger"
                        onClick={() => setSelectedSlotHour(hour === selectedSlotHour ? null : hour)}
                      >
                        <span style={{ fontSize: 12, color: MUTED }}>+ Drop / Click to place item</span>
                      </div>
                    )}

                    {/* Inline dropdown/select for mobile touch access */}
                    {selectedSlotHour === hour && !renderedNode && (
                      <div style={{
                        position: "absolute",
                        top: "100%",
                        left: "10px",
                        background: SURFACE,
                        border: `1px solid ${BORDER}`,
                        borderRadius: 12,
                        padding: 12,
                        zIndex: 20,
                        boxShadow: "0 10px 25px rgba(0,0,0,0.3)",
                        display: "flex",
                        flexDirection: "column",
                        gap: 8,
                        width: 250
                      }}>
                        <div style={{ fontSize: 11, fontWeight: "bold", color: MUTED }}>Place item at {hour}:</div>
                        
                        {habits.length > 0 && (
                          <div>
                            <div style={{ fontSize: 9, color: MUTED, textTransform: "uppercase", marginBottom: 4 }}>Habits</div>
                            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                              {habits.map(h => (
                                <button key={h.habit_id} onClick={() => { placeItem(hour, "habit", h.habit_id); setSelectedSlotHour(null); }}
                                  style={{ padding: "6px 8px", background: SURFACE2, border: `1px solid ${BORDER}`, color: TEXT, borderRadius: 6, fontSize: 11, textAlign: "left", cursor: "pointer" }}>
                                  {h.habit_name}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {unplannedTasks.length > 0 && (
                          <div style={{ marginTop: 4 }}>
                            <div style={{ fontSize: 9, color: MUTED, textTransform: "uppercase", marginBottom: 4 }}>Tasks</div>
                            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                              {unplannedTasks.map(t => (
                                <button key={t.id} onClick={() => { placeItem(hour, "task", t.id); setSelectedSlotHour(null); }}
                                  style={{ padding: "6px 8px", background: SURFACE2, border: `1px solid ${BORDER}`, color: TEXT, borderRadius: 6, fontSize: 11, textAlign: "left", cursor: "pointer" }}>
                                  {t.title}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {unplannedGoals.length > 0 && (
                          <div style={{ marginTop: 4 }}>
                            <div style={{ fontSize: 9, color: MUTED, textTransform: "uppercase", marginBottom: 4 }}>Goals</div>
                            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                              {unplannedGoals.map(g => (
                                <button key={g.id} onClick={() => { placeItem(hour, "goal", g.id); setSelectedSlotHour(null); }}
                                  style={{ padding: "6px 8px", background: SURFACE2, border: `1px solid ${BORDER}`, color: TEXT, borderRadius: 6, fontSize: 11, textAlign: "left", cursor: "pointer" }}>
                                  {g.title}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        <button onClick={() => setSelectedSlotHour(null)} style={{ padding: "6px", background: "transparent", border: "none", color: "#ef4444", fontSize: 11, cursor: "pointer" }}>Cancel</button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* --- Tomorrow Planning Modal --- */}
      {showTomorrowModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }} onClick={() => setShowTomorrowModal(false)}>
          <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 20, padding: 32, width: 440, maxWidth: "90vw" }} onClick={e => e.stopPropagation()}>
            <h2 style={{ color: TEXT, marginBottom: 8, fontSize: 20 }}>📝 Plan Tomorrow</h2>
            <p style={{ color: MUTED, fontSize: 13, marginBottom: 20 }}>Research shows identifying the top 3 priorities the night before boosts focus and productivity dramatically.</p>
            
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {[0, 1, 2].map(idx => (
                <div key={idx}>
                  <label style={{ fontSize: 11, color: MUTED, fontWeight: 700, textTransform: "uppercase", display: "block", marginBottom: 6 }}>Priority #{idx + 1}</label>
                  <input
                    type="text"
                    value={priorities[idx]}
                    placeholder={`e.g. ${idx === 0 ? "Complete presentation" : idx === 1 ? "Workout 45 min" : "Read 15 pages"}`}
                    onChange={e => {
                      const next = [...priorities];
                      next[idx] = e.target.value;
                      setPriorities(next);
                    }}
                    style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT, fontSize: 13 }}
                  />
                </div>
              ))}

              <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
                <button
                  onClick={() => setShowTomorrowModal(false)}
                  style={{ flex: 1, padding: "12px", borderRadius: 10, border: `1px solid ${BORDER}`, background: "transparent", color: MUTED, cursor: "pointer" }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveTomorrowPriorities}
                  style={{ flex: 2, padding: "12px", borderRadius: 10, border: "none", background: G, color: "#000", fontWeight: 700, cursor: "pointer" }}
                >
                  Save Priorities
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- Weekly Review Modal --- */}
      {showWeeklyReviewModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }} onClick={() => setShowWeeklyReviewModal(false)}>
          <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 20, padding: 32, width: 440, maxWidth: "90vw" }} onClick={e => e.stopPropagation()}>
            <h2 style={{ color: TEXT, marginBottom: 8, fontSize: 20 }}>📊 Weekly Life Review</h2>
            <p style={{ color: MUTED, fontSize: 13, marginBottom: 20 }}>Reflect on your metrics over the last 7 days to keep your life balanced.</p>
            
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <div style={{ background: SURFACE2, padding: "12px 16px", borderRadius: 10, border: `1px solid ${BORDER}` }}>
                  <span style={{ fontSize: 10, color: MUTED, fontWeight: 700, textTransform: "uppercase" }}>Habits Completed</span>
                  <div style={{ fontSize: 22, fontWeight: 800, color: G, marginTop: 4 }}>{weeklyStats.habitRate}%</div>
                </div>
                <div style={{ background: SURFACE2, padding: "12px 16px", borderRadius: 10, border: `1px solid ${BORDER}` }}>
                  <span style={{ fontSize: 10, color: MUTED, fontWeight: 700, textTransform: "uppercase" }}>Tasks Done</span>
                  <div style={{ fontSize: 22, fontWeight: 800, color: "#00ccff", marginTop: 4 }}>{weeklyStats.tasksDone}</div>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <div style={{ background: SURFACE2, padding: "12px 16px", borderRadius: 10, border: `1px solid ${BORDER}` }}>
                  <span style={{ fontSize: 10, color: MUTED, fontWeight: 700, textTransform: "uppercase" }}>Best Day</span>
                  <div style={{ fontSize: 16, fontWeight: 800, color: G, marginTop: 4 }}>{weeklyStats.bestDay}</div>
                </div>
                <div style={{ background: SURFACE2, padding: "12px 16px", borderRadius: 10, border: `1px solid ${BORDER}` }}>
                  <span style={{ fontSize: 10, color: MUTED, fontWeight: 700, textTransform: "uppercase" }}>Worst Day</span>
                  <div style={{ fontSize: 16, fontWeight: 800, color: "#ef4444", marginTop: 4 }}>{weeklyStats.worstDay}</div>
                </div>
              </div>

              {/* AI Coaching Suggestion */}
              <div style={{ background: `${G}0a`, border: `1px solid ${G}33`, padding: 16, borderRadius: 12, display: "flex", flexDirection: "column", gap: 6 }}>
                <span style={{ fontSize: 10, color: G, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em" }}>AI Advisor Recommendation</span>
                <span style={{ fontSize: 12, color: TEXT, lineHeight: 1.5 }}>
                  {weeklyStats.worstDay === "Saturday" || weeklyStats.worstDay === "Sunday" ? 
                    `${weeklyStats.worstDay} was your weakest day. Try scheduling lighter habits on weekends to avoid burnout, or stack your habits right after morning wake up.` : 
                    `Your habit completion rates are solid. To boost your worst day (${weeklyStats.worstDay}), try setting a dedicated time block with a focus timer for study/exercise.`
                  }
                </span>
              </div>

              <button
                onClick={() => setShowWeeklyReviewModal(false)}
                style={{ width: "100%", padding: "12px", borderRadius: 10, border: "none", background: G, color: "#000", fontWeight: 700, cursor: "pointer", marginTop: 10 }}
              >
                Done Reflection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Inject custom styling hover trigger */}
      <style>{`
        .hover-trigger:hover {
          opacity: 0.8 !important;
        }
      `}</style>
        </div>
      )}
    </div>
  );
}
