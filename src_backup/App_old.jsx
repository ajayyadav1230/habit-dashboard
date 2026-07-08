import { useState, useEffect, useRef } from "react";
import supabase from "./supabase";
import Login from "./Login";
import LandingPage from "./components/LandingPage";
import DailyPlanner from "./components/DailyPlanner";
import RoutineBuilder from "./components/RoutineBuilder";
import FocusMode from "./components/FocusMode";
import LifeDashboard from "./components/LifeDashboard";
import HabitStackingAndMarketplace from "./components/HabitStackingAndMarketplace";
import KnowledgeVault from "./components/KnowledgeVault";
import GpsRunTracker from "./components/GpsRunTracker";
import ShieldHub from "./components/ShieldHub";
import SaaSControlsAndShop from "./components/SaaSControlsAndShop";

// Import newly refactored subcomponents
import KpiCard from "./components/KpiCard";
import HabitGrid from "./components/HabitGrid";
import CalendarView from "./components/CalendarView";
import DailyJournal from "./components/DailyJournal";
import HabitDetails from "./components/HabitDetails";
import LevelBar from "./components/LevelBar";
import StreakFreezeCard from "./components/StreakFreezeCard";
import ChallengesPanel from "./components/ChallengesPanel";
import FriendsPanel from "./components/FriendsPanel";
import ShareCardModal from "./components/ShareCardModal";
import AiCoachPanel from "./components/AiCoachPanel";
import WeeklyReviewCard from "./components/WeeklyReviewCard";
import SmartSuggestionsCard from "./components/SmartSuggestionsCard";
import TemplatesModal from "./components/TemplatesModal";
import ProPaywall from "./components/ProPaywall";

// Import context and helper utils
import { ThemeProvider, useTheme } from "./context/ThemeContext";
import {
  fmt,
  parseDate,
  computeStats,
  getBarData,
  getLineData,
  getInsights,
  getCategoryStats,
  getWeakestWeekday
} from "./lib/habitUtils";

import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell, AreaChart, Area,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from "recharts";

// ─── Deterministic sample data ────────────────────────────────────────────────
const HABITS_INIT = [
  { habit_id: 1, habit_name: "Morning Meditation", category: "Mindfulness", target_frequency: "daily", color: "#00ff88" },
  { habit_id: 2, habit_name: "Exercise 30 min",    category: "Fitness",     target_frequency: "daily", color: "#00ccff" },
  { habit_id: 3, habit_name: "Read 20 pages",      category: "Learning",    target_frequency: "daily", color: "#ff6b9d" },
  { habit_id: 4, habit_name: "Cold Shower",        category: "Wellness",    target_frequency: "daily", color: "#ffd166" },
  { habit_id: 5, habit_name: "No Sugar",           category: "Nutrition",   target_frequency: "daily", color: "#a78bfa" },
];

const generateTracking = () => {
  const rows = [];
  const today = new Date();
  for (let d = 27; d >= 0; d--) {
    const date = new Date(today); date.setDate(today.getDate() - d);
    const ds = date.toISOString().split("T")[0];
    HABITS_INIT.forEach(h => {
      const seed = (h.habit_id * 7 + d * 13) % 17;
      rows.push({ date: ds, habit_id: h.habit_id, completed: seed > 4, score: seed > 4 ? Math.round(60 + seed * 2.5) : 0 });
    });
  }
  return rows;
};

const TRACKING_INIT = generateTracking();

const CATEGORIES = ["All", "Fitness", "Mindfulness", "Learning", "Wellness", "Nutrition", "Productivity"];
const BADGES = [
  { id: 1, name: "7-Day Streak",    icon: "🔥", earned: true  },
  { id: 2, name: "Perfect Week",    icon: "⭐", earned: true  },
  { id: 3, name: "Night Owl",       icon: "🦉", earned: false },
  { id: 4, name: "Early Bird",      icon: "🌅", earned: true  },
  { id: 5, name: "Consistency Pro", icon: "💎", earned: false },
  { id: 6, name: "30-Day Master",   icon: "🏆", earned: false },
];

// XP rules
const XP_RULES = {
  habit_complete: 10,
  streak_7: 50,
  streak_30: 200,
};

const xpForLevel = (level) => level * 1000;

function getPeakCompletionTime(userId) {
  try {
    const savedHours = JSON.parse(localStorage.getItem(`completion_hours_${userId}`) || "[]");
    if (savedHours.length === 0) return "07:30 AM";
    const counts = {};
    let maxHour = 7;
    let maxCount = 0;
    savedHours.forEach(h => {
      counts[h] = (counts[h] || 0) + 1;
      if (counts[h] > maxCount) {
        maxCount = counts[h];
        maxHour = h;
      }
    });
    const ampm = maxHour >= 12 ? "PM" : "AM";
    const displayHour = maxHour % 12 || 12;
    return `${String(displayHour).padStart(2, "0")}:00 ${ampm}`;
  } catch (e) {
    return "07:30 AM";
  }
}
// ─── Main Dashboard ───────────────────────────────────────────────────────────
export function HabitDashboard() {
  const {
    theme,
    setTheme,
    activeThemeSkin,
    setActiveThemeSkin,
    G,
    G2,
    BG,
    SURFACE,
    SURFACE2,
    BORDER,
    TEXT,
    MUTED
  } = useTheme();
  const [user, setUser] = useState(null);
  const [isLoadingUserData, setIsLoadingUserData] = useState(true);
  const [habits, setHabits] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [challenges, setChallenges] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [tracking, setTracking] = useState(TRACKING_INIT);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [newHabit, setNewHabit] = useState({ habit_name:"", category:"Fitness", target_frequency:"daily", color:"#00ff88" });
  const [newTask, setNewTask] = useState({ title:"", due_date:"", priority:"Medium", completed:false });
  const [filter, setFilter] = useState("All");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiInsights, setAiInsights] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showShareCard, setShowShareCard] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [habitToDelete, setHabitToDelete] = useState(null);
  const [showResetPasswordModal, setShowResetPasswordModal] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState(1);
  const [onboardingGoal, setOnboardingGoal] = useState("");
  const [onboardingStarterHabits, setOnboardingStarterHabits] = useState([]);
  const [customStarterHabit, setCustomStarterHabit] = useState("");

  const [remindersEnabled, setRemindersEnabled] = useState(() => {
    const saved = localStorage.getItem("reminders_enabled");
    return saved !== "false";
  });
  const [habitReminderTime, setHabitReminderTime] = useState(() => {
    return localStorage.getItem("habit_reminder_time") || "18:00";
  });
  const [taskReminderOffset, setTaskReminderOffset] = useState(() => {
    return parseInt(localStorage.getItem("task_reminder_offset") || "60");
  });

  useEffect(() => {
    localStorage.setItem("reminders_enabled", remindersEnabled);
  }, [remindersEnabled]);

  useEffect(() => {
    localStorage.setItem("habit_reminder_time", habitReminderTime);
  }, [habitReminderTime]);

  useEffect(() => {
    localStorage.setItem("task_reminder_offset", taskReminderOffset);
  }, [taskReminderOffset]);

  useEffect(() => {
    if (user && typeof window !== "undefined" && "Notification" in window) {
      if (Notification.permission === "default") {
        Notification.requestPermission();
      }
    }
  }, [user]);

  useEffect(() => {
    if (!remindersEnabled) return;
    const interval = setInterval(() => {
      const now = new Date();
      const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      if (timeStr === habitReminderTime) {
        new Notification("Habit Reminder", { body: "Time to complete your daily habits!" });
      }
    }, 60000);
    return () => clearInterval(interval);
  }, [remindersEnabled, habitReminderTime]);

  const ONBOARDING_STARTERS = {
    Fitness: [
      { habit_name: "Morning Stretching", category: "Fitness", color: "#00ff88" },
      { habit_name: "30 Min Jog / Walk", category: "Fitness", color: "#00ccff" },
      { habit_name: "Hit Daily Gym Session", category: "Fitness", color: "#ff6b9d" }
    ],
    Productivity: [
      { habit_name: "No Phone 1hr After Wake", category: "Productivity", color: "#ffd166" },
      { habit_name: "Plan Tomorrow's Schedule", category: "Productivity", color: "#a78bfa" },
      { habit_name: "4 Pomodoro Sessions", category: "Productivity", color: "#00ff88" }
    ],
    Learning: [
      { habit_name: "Read 15 Pages of Book", category: "Learning", color: "#00ccff" },
      { habit_name: "Study Selected Course 30m", category: "Learning", color: "#ff6b9d" },
      { habit_name: "Learn 5 New Words", category: "Learning", color: "#ffd166" }
    ],
    "Weight Loss": [
      { habit_name: "Walk 10,000 Steps", category: "Fitness", color: "#00ff88" },
      { habit_name: "Log All Daily Meals", category: "Nutrition", color: "#a78bfa" },
      { habit_name: "Zero Processed Sugars", category: "Nutrition", color: "#ff6b9d" }
    ],
    Custom: []
  };

  const [profileName, setProfileName] = useState("");
  const [journal, setJournal] = useState({ mood:"😊", wentWell:"", improve:"" });
  const [selectedHabit, setSelectedHabit] = useState(null);
  const [habitNotes, setHabitNotes] = useState({});

  // Retention feature state
  const [xp, setXp] = useState(0);
  const [xpLog, setXpLog] = useState([]);
  const [streakFreezes, setStreakFreezes] = useState(1);

  // SaaS and customization theme states
  const [isPro, setIsPro] = useState(false);
  const [toast, setToast] = useState(null);
  const [trialDaysRemaining, setTrialDaysRemaining] = useState(3);
  const [isFocusTimerRunning, setIsFocusTimerRunning] = useState(false);
  const [habitsSubTab, setHabitsSubTab] = useState("track"); // "track" | "stacking" | "run_tracker"
  const [progressSubTab, setProgressSubTab] = useState("analytics"); // "analytics" | "coach" | "reflections"
  const [profileSubTab, setProfileSubTab] = useState("details"); // "details" | "achievements" | "shop"

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12)  return { text:"Good Morning",   emoji:"☀️",  message:"Ready to build your day?" };
    if (hour >= 12 && hour < 17) return { text:"Good Afternoon", emoji:"🌤️", message:"Keep your momentum going." };
    if (hour >= 17 && hour < 21) return { text:"Good Evening",   emoji:"🌆",  message:"Finish your day strong." };
    return { text:"Good Night", emoji:"🌙", message:"Reflect and prepare for tomorrow." };
  };
  const greeting = getGreeting();

  // Demo friends data for the leaderboard (Feature 9) — replace with a real
  // "friends" table + query once that part of the schema exists.
  const friends = [
    { name: "Ajay",  streak: 17 },
    { name: "Rohan", streak: 13 },
    { name: "Rahul", streak: 8  },
  ];

  // Theme tokens consumed from ThemeContext

  // ─── Derived data ─────────────────────────────────────────────────────────
  const formatDate = (date) => date.toISOString().split("T")[0];

  const stats         = computeStats(habits, tracking);
  const barData       = getBarData(habits, tracking);
  const lineData      = getLineData(habits, tracking);
  const localInsights = getInsights(habits, tracking);
  const categoryStats = getCategoryStats(habits, tracking);
  const filteredHabits = filter === "All" ? habits : habits.filter(h => h.category === filter);
  const filteredTasks  = tasks.filter(task => task.due_date === formatDate(selectedDate));
  const topHabit = [...habits].map(h => {
    const rows = tracking.filter(t => t.habit_id === h.habit_id);
    const rate = rows.length ? rows.filter(t=>t.completed).length / rows.length : 0;
    return { ...h, rate };
  }).sort((a,b)=>b.rate-a.rate)[0];

  const taskStats = {
    completed: tasks.filter(t => t.completed).length,
    overdue:   tasks.filter(t => !t.completed && new Date(t.due_date) < new Date()).length,
    success:   tasks.length ? Math.round((tasks.filter(t=>t.completed).length / tasks.length) * 100) : 0,
  };

  const heatmapData = (() => {
    const today = new Date();
    return Array.from({ length: 28 }, (_, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const ds = fmt(d);
      const done = tracking.filter(t => t.date === ds && t.completed).length;
      const pct  = habits.length ? done / habits.length : 0;
      return { date: ds, pct, day: d.toLocaleDateString("en", { weekday: "short" }), label: `${ds}: ${Math.round(pct * 100)}%` };
    });
  })();

  // ─── Auth ─────────────────────────────────────────────────────────────────
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      if (event === "PASSWORD_RECOVERY") {
        setShowResetPasswordModal(true);
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  // Save theme preference
  useEffect(() => { localStorage.setItem("theme", theme); }, [theme]);

  // ─── Supabase helpers ─────────────────────────────────────────────────────
  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) { console.error("SIGN OUT ERROR:", error); return; }
    setUser(null);
  };

  const handleUpdatePassword = async () => {
    if (!newPassword.trim()) {
      alert("Please enter a new password");
      return;
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword.trim() });
    if (error) {
      alert(error.message);
    } else {
      alert("Password updated successfully!");
      setShowResetPasswordModal(false);
      setNewPassword("");
    }
  };

  const handleOnboardingComplete = async () => {
    let selectedList = [...onboardingStarterHabits];
    if (onboardingGoal === "Custom" && customStarterHabit.trim()) {
      selectedList.push({
        habit_name: customStarterHabit.trim(),
        category: "Productivity",
        color: "#00ff88"
      });
    }

    for (const h of selectedList) {
      await addHabit({
        habit_name: h.habit_name,
        category: h.category,
        target_frequency: "daily",
        color: h.color
      });
    }

    if (user) {
      localStorage.setItem(`onboarded_${user.id}`, "true");
      try {
        await supabase.from("profiles").update({ onboarding_completed: true }).eq("id", user.id);
      } catch (e) {}
    }

    awardXp(200, "Onboarding Completed");
    triggerToast("🎉 Welcome to HabitOS! Your starter habits are initialized. +200 XP!");
    setShowOnboarding(false);
  };

  const signInWithGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({ provider: "google" });
    if (error) console.error("GOOGLE SIGN IN ERROR:", error);
  };

  const createProfile = async () => {
    if (!user) return;
    const { error } = await supabase.from("profiles").upsert({
      id: user.id, email: user.email,
      name: user.user_metadata?.full_name || "",
      avatar_url: user.user_metadata?.avatar_url || ""
    });
    if (error) console.error("CREATE PROFILE ERROR:", error);
  };

  const loadProfile = async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase.from("profiles").select("*").eq("id", user.id).single();
      if (error) throw error;
      if (data) {
        setProfileName(data.name || "");
        if (typeof data.xp === "number") setXp(data.xp);
        if (typeof data.streak_freezes === "number") setStreakFreezes(data.streak_freezes);
        if (data.is_pro !== undefined) {
          setIsPro(!!data.is_pro);
          localStorage.setItem(`is_pro_${user.id}`, !!data.is_pro);
        }
        if (data.onboarding_completed !== undefined) {
          localStorage.setItem(`onboarded_${user.id}`, !!data.onboarding_completed ? "true" : "false");
        }
      }
    } catch (err) {
      console.warn("Could not load profile from Supabase, using localStorage cached values:", err.message);
      setIsPro(localStorage.getItem(`is_pro_${user.id}`) === "true");
    }
  };

  const saveProfile = async () => {
    const { error } = await supabase.from("profiles").upsert({ id: user.id, email: user.email, name: profileName });
    if (error) { alert(error.message); return; }
    alert("Profile Saved");
  };

  // Persist xp/freezes whenever they change, best-effort (ignored if columns absent)
  const persistProgress = async (nextXp, nextFreezes) => {
    if (!user) return;
    await supabase.from("profiles").upsert({
      id: user.id, email: user.email, name: profileName,
      xp: nextXp, streak_freezes: nextFreezes
    });
  };

  const awardXp = (amount, label) => {
    setXp(prev => {
      const next = prev + amount;
      persistProgress(next, streakFreezes);
      return next;
    });
    setXpLog(prev => [{ label, amount, at: Date.now() }, ...prev].slice(0, 10));
  };

  const triggerToast = (msg) => {
    setToast({
      message: msg,
      id: Date.now()
    });
  };

  const completeHabitForToday = async (hid) => {
    const dateStr = fmt(new Date());
    const existing = tracking.find(t => String(t.habit_id) === String(hid) && t.date === dateStr);
    if (!existing) {
      await toggleTracking(hid, dateStr);
    }
  };

  const navigateToBilling = () => {
    setActiveTab("profile");
    setProfileSubTab("shop");
  };

  const loadHabits = async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase.from("habits").select("*").eq("user_id", user.id).order("created_at", { ascending: true });
      if (error) throw error;
      const habitsList = data.map(h => ({ habit_id: h.id, habit_name: h.habit_name, category: h.category, target_frequency: h.target_frequency, color: h.color }));
      setHabits(habitsList);
      localStorage.setItem(`habits_fallback_${user.id}`, JSON.stringify(habitsList));
    } catch (err) {
      console.warn("Using offline fallback for habits:", err.message);
      const saved = localStorage.getItem(`habits_fallback_${user.id}`);
      if (saved) setHabits(JSON.parse(saved));
      else setHabits(HABITS_INIT);
    }
  };

  const loadTracking = async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase.from("habit_logs").select("*").eq("user_id", user.id);
      if (error) throw error;
      const logs = data.map(log => ({ habit_id: log.habit_id, date: log.date, completed: log.completed, score: log.score }));
      setTracking(logs);
      localStorage.setItem(`tracking_fallback_${user.id}`, JSON.stringify(logs));
    } catch (err) {
      console.warn("Using offline fallback for tracking logs:", err.message);
      const saved = localStorage.getItem(`tracking_fallback_${user.id}`);
      if (saved) setTracking(JSON.parse(saved));
    }
  };



  const loadTasks = async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase.from("tasks").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
      if (error) throw error;
      setTasks(data);
      localStorage.setItem(`tasks_fallback_${user.id}`, JSON.stringify(data));
    } catch (err) {
      console.warn("Using offline fallback for tasks:", err.message);
      const saved = localStorage.getItem(`tasks_fallback_${user.id}`);
      if (saved) setTasks(JSON.parse(saved));
    }
  };

  const loadChallenges = async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase.from("challenges").select("*").eq("user_id", user.id);
      if (error) throw error;
      setChallenges(data);
      localStorage.setItem(`challenges_fallback_${user.id}`, JSON.stringify(data));
    } catch (err) {
      console.warn("Using offline fallback for challenges:", err.message);
      const saved = localStorage.getItem(`challenges_fallback_${user.id}`);
      if (saved) setChallenges(JSON.parse(saved));
    }
  };

  useEffect(() => {
    if (!user) {
      setIsLoadingUserData(true);
      return;
    }
    const syncUserData = async () => {
      setIsLoadingUserData(true);
      await createProfile();
      await Promise.all([
        loadHabits(),
        loadTracking(),
        loadProfile(),
        loadTasks(),
        loadChallenges(),
      ]);
      // Load Pro Status & Custom Skin
      setIsPro(localStorage.getItem(`is_pro_${user.id}`) === "true");
      setActiveThemeSkin(localStorage.getItem(`active_skin_${user.id}`) || "default");
      const savedTrial = localStorage.getItem(`trial_days_${user.id}`);
      if (savedTrial) {
        setTrialDaysRemaining(parseInt(savedTrial));
      } else {
        localStorage.setItem(`trial_days_${user.id}`, "3");
        setTrialDaysRemaining(3);
      }
      setIsLoadingUserData(false);
    };
    void syncUserData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // Onboarding Trigger hook
  useEffect(() => {
    if (!isLoadingUserData && user) {
      const hasOnboarded = localStorage.getItem(`onboarded_${user.id}`);
      if (hasOnboarded !== "true" && habits.length === 0) {
        setShowOnboarding(true);
        setOnboardingStep(1);
      }
    }
  }, [isLoadingUserData, user, habits]);

  // Reminder interval scanner
  useEffect(() => {
    if (!user || !remindersEnabled) return;
    const notifiedKeys = new Set();

    const checkReminders = () => {
      const now = new Date();
      const timeStr = now.toTimeString().slice(0, 5); // "HH:MM"

      if (timeStr === habitReminderTime) {
        const key = `habit_${timeStr}_${now.toDateString()}`;
        if (!notifiedKeys.has(key)) {
          notifiedKeys.add(key);
          const title = "HabitOS Reminder ⏰";
          const body = "Time to work on your daily habits! Open HabitOS to log your progress.";
          triggerToast(`⏰ Reminder: Time to work on your habits!`);
          if ("Notification" in window && Notification.permission === "granted") {
            new Notification(title, { body, icon: "/favicon.svg" });
          }
        }
      }

      const todayStr = fmt(now);
      const todaysTasks = tasks.filter(t => t.due_date === todayStr && !t.completed);
      todaysTasks.forEach(task => {
        if (timeStr === "09:00") {
          const key = `task_${task.id}_${now.toDateString()}`;
          if (!notifiedKeys.has(key)) {
            notifiedKeys.add(key);
            const title = "Task Due Today 📋";
            const body = `Reminder: "${task.title}" is due today. Priority: ${task.priority}`;
            triggerToast(`📋 Task Reminder: "${task.title}" is due today!`);
            if ("Notification" in window && Notification.permission === "granted") {
              new Notification(title, { body, icon: "/favicon.svg" });
            }
          }
        }
      });
    };

    const interval = setInterval(checkReminders, 30000);
    return () => clearInterval(interval);
  }, [user, habits, tasks, remindersEnabled, habitReminderTime, taskReminderOffset]);

  // Proactive simulated wearables sync background loop
  useEffect(() => {
    if (!user || habits.length === 0) return;
    
    const interval = setInterval(async () => {
      const savedWearables = localStorage.getItem(`wearables_${user.id}`);
      if (!savedWearables) return;
      
      let w = {};
      try {
        w = JSON.parse(savedWearables);
      } catch (e) {
        return;
      }
      
      const activeWearables = Object.keys(w).filter(k => w[k]);
      if (activeWearables.length === 0) return;
      
      // Select a random active wearable
      const selected = activeWearables[Math.floor(Math.random() * activeWearables.length)];
      const todayStr = new Date().toISOString().split("T")[0];
      
      // Find a fitness/sleep habit to sync
      const targetHabit = habits.find(h => {
        const name = h.habit_name.toLowerCase();
        const category = h.category.toLowerCase();
        
        const completed = tracking.find(t => String(t.habit_id) === String(h.habit_id) && t.date === todayStr)?.completed;
        if (completed) return false;
        
        if (selected === "fitbit" || selected === "googleFit") {
          return name.includes("workout") || name.includes("gym") || name.includes("exercise") || name.includes("walk") || name.includes("run") || name.includes("steps") || category.includes("fitness");
        } else if (selected === "appleHealth") {
          return name.includes("sleep") || name.includes("rest") || name.includes("bed") || name.includes("water") || name.includes("drink") || category.includes("health") || category.includes("mindfulness");
        }
        return false;
      });
      
      if (targetHabit) {
        // Mock API Complete tracking
        const hid = targetHabit.habit_id;
        const date = todayStr;
        const existing = tracking.find(t => String(t.habit_id) === String(hid) && t.date === date);
        if (!existing) {
          const { error } = await supabase.from("habit_logs").insert([{ habit_id: hid, date, completed: true, score: 100, user_id: user.id }]).select();
          if (error) { console.error("INSERT TRACKING ERROR:", error); return; }
          
          awardXp(50, "Wearable Sync Reward");
          const updatedTracking = [...tracking, { habit_id: hid, date, completed: true, score: 100 }];
          const newStats = computeStats(habits, updatedTracking);
          if (newStats.streak === 7)  awardXp(XP_RULES.streak_7, "7 Day Streak");
          if (newStats.streak === 30) awardXp(XP_RULES.streak_30, "30 Day Streak");
          await loadTracking();
          
          const sourceName = selected === "appleHealth" ? "Apple Health" : selected === "googleFit" ? "Google Fit" : "Fitbit";
          const metricText = selected === "appleHealth" ? "synced health metrics & sleep logs" : "synced 10,240 step metrics";
          
          setToast({
            message: `⌚ ${sourceName} ${metricText}! Habit "${targetHabit.habit_name}" automatically completed. (+50 XP)`,
            id: Date.now()
          });
        }
      }
    }, 15000);
    
    return () => clearInterval(interval);
  }, [user, habits, tracking]);

  // Wearable Sync Toast Banner Auto-Hider
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const handleSaveProfileName = async (name) => {
    setProfileName(name);
    if (user) {
      await supabase.from("profiles").upsert({ id: user.id, email: user.email, name: name });
    }
  };

  const addTask = async () => {
    if (!newTask.title.trim() || !newTask.due_date) { alert("Please enter title and date"); return; }
    
    const localId = Date.now();
    const newLocalTask = {
      id: localId,
      user_id: user.id,
      title: newTask.title,
      due_date: newTask.due_date,
      priority: newTask.priority,
      completed: false
    };

    try {
      const { data, error } = await supabase.from("tasks").insert([{
        user_id: user.id, title: newTask.title, due_date: newTask.due_date,
        priority: newTask.priority, completed: false
      }]).select();
      if (error) throw error;
      if (data && data[0]) {
        newLocalTask.id = data[0].id;
      }
    } catch (err) {
      console.warn("Failed to add task to database, saving offline:", err.message);
    }

    setTasks(prev => {
      const next = [newLocalTask, ...prev];
      localStorage.setItem(`tasks_fallback_${user.id}`, JSON.stringify(next));
      return next;
    });

    setNewTask({ title:"", due_date:"", priority:"Medium", completed:false });
    setShowTaskForm(false);
  };

  const completeTask = async (id) => {
    setTasks(prev => {
      const next = prev.map(t => String(t.id) === String(id) ? { ...t, completed: true } : t);
      localStorage.setItem(`tasks_fallback_${user.id}`, JSON.stringify(next));
      return next;
    });

    try {
      const { error } = await supabase.from("tasks").update({ completed: true }).eq("id", id);
      if (error) throw error;
    } catch (err) {
      console.warn("Failed to mark task complete in database, updated offline:", err.message);
    }
  };

  const rescheduleTask = async (id, newDate) => {
    setTasks(prev => {
      const next = prev.map(t => String(t.id) === String(id) ? { ...t, due_date: newDate } : t);
      localStorage.setItem(`tasks_fallback_${user.id}`, JSON.stringify(next));
      return next;
    });

    try {
      const { error } = await supabase.from("tasks").update({ due_date: newDate }).eq("id", id);
      if (error) throw error;
    } catch (err) {
      console.warn("Failed to reschedule task in database, updated offline:", err.message);
    }
  };

  const toggleTracking = async (hid, date) => {
    const existing = tracking.find(t => String(t.habit_id) === String(hid) && t.date === date);
    
    let nextTracking = [];
    if (existing) {
      nextTracking = tracking.filter(t => !(String(t.habit_id) === String(hid) && t.date === date));
    } else {
      nextTracking = [...tracking, { habit_id: hid, date, completed: true, score: 100 }];
      awardXp(XP_RULES.habit_complete, "Habit Complete");
      const newStats = computeStats(habits, nextTracking);
      if (newStats.streak === 7)  awardXp(XP_RULES.streak_7, "7 Day Streak");
      if (newStats.streak === 30) awardXp(XP_RULES.streak_30, "30 Day Streak");
      
      // Save completion hour for Peak Completion Time calculation
      try {
        const hour = new Date().getHours();
        const savedHours = JSON.parse(localStorage.getItem(`completion_hours_${user.id}`) || "[]");
        savedHours.push(hour);
        localStorage.setItem(`completion_hours_${user.id}`, JSON.stringify(savedHours));
      } catch (e) {}
    }
    
    setTracking(nextTracking);
    localStorage.setItem(`tracking_fallback_${user.id}`, JSON.stringify(nextTracking));

    try {
      if (existing) {
        const { error } = await supabase.from("habit_logs").delete().eq("habit_id", hid).eq("date", date);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("habit_logs").insert([{ habit_id: hid, date, completed: true, score: 100, user_id: user.id }]).select();
        if (error) throw error;
      }
    } catch (err) {
      console.warn("Failed to update tracking log in database, saved offline:", err.message);
    }
  };

  const useStreakFreeze = async () => {
    if (streakFreezes <= 0) return;
    const next = streakFreezes - 1;
    setStreakFreezes(next);
    await persistProgress(xp, next);
    alert("Streak Freeze applied — today is protected even if you miss a habit.");
  };

  const addHabit = async (override) => {
    const source = override || newHabit;
    if (!source.habit_name.trim()) return;
    
    const localId = Date.now();
    const newLocalHabit = {
      habit_id: localId,
      habit_name: source.habit_name,
      category: source.category,
      target_frequency: source.target_frequency || "daily",
      color: source.color || G
    };
    
    try {
      const { data, error } = await supabase.from("habits").insert([{
        user_id: user.id, habit_name: source.habit_name,
        category: source.category, target_frequency: source.target_frequency || "daily", color: source.color || G
      }]).select();
      if (error) throw error;
      if (data && data[0]) {
        newLocalHabit.habit_id = data[0].id;
      }
    } catch (err) {
      console.warn("Failed to add habit to database, saving offline:", err.message);
    }
    
    setHabits(prev => {
      const next = [...prev, newLocalHabit];
      localStorage.setItem(`habits_fallback_${user.id}`, JSON.stringify(next));
      return next;
    });

    if (!override) {
      setNewHabit({ habit_name:"", category:"Fitness", target_frequency:"daily", color:G });
      setShowAddModal(false);
    }
  };

  const importTemplate = async (template) => {
    for (const h of template.habits) {
      await addHabit({ habit_name: h.habit_name, category: h.category, target_frequency: "daily", color: h.color });
    }
    setShowTemplates(false);
  };

  const addSuggestedHabit = async (s) => {
    await addHabit({ habit_name: s.habit_name, category: s.category, target_frequency: "daily", color: G });
  };

  const deleteHabit = async (id) => {
    setHabits(prev => {
      const next = prev.filter(h => String(h.habit_id) !== String(id));
      localStorage.setItem(`habits_fallback_${user.id}`, JSON.stringify(next));
      return next;
    });

    try {
      const { error } = await supabase.from("habits").delete().eq("id", id);
      if (error) throw error;
    } catch (err) {
      console.warn("Failed to delete habit from database, updated offline:", err.message);
    }
    setHabitToDelete(null);
  };



  const startChallenge = async (preset) => {
    const localId = Date.now();
    const newLocalChallenge = {
      id: localId,
      user_id: user.id,
      title: preset.title,
      target_days: preset.target_days,
      current_day: 0,
      emoji: preset.emoji
    };

    try {
      const { data, error } = await supabase.from("challenges").insert([{
        user_id: user.id, title: preset.title, target_days: preset.target_days, current_day: 0, emoji: preset.emoji
      }]).select();
      if (error) throw error;
      if (data && data[0]) {
        newLocalChallenge.id = data[0].id;
      }
    } catch (err) {
      console.warn("Failed to add challenge to database, saving offline:", err.message);
    }

    setChallenges(prev => {
      const next = [...prev, newLocalChallenge];
      localStorage.setItem(`challenges_fallback_${user.id}`, JSON.stringify(next));
      return next;
    });
  };

  const deleteChallenge = async (id) => {
    setChallenges(prev => {
      const next = prev.filter(c => String(c.id) !== String(id));
      localStorage.setItem(`challenges_fallback_${user.id}`, JSON.stringify(next));
      return next;
    });

    try {
      const { error } = await supabase.from("challenges").delete().eq("id", id);
      if (error) throw error;
    } catch (err) {
      console.warn("Failed to delete challenge from database, updated offline:", err.message);
    }
  };

  const saveHabitNote = (habitId, text) => {
    setHabitNotes(prev => ({ ...prev, [habitId]: text }));
  };

  const exportCSV = () => {
    const rows = [["date","habit_id","habit_name","category","completed","score"]];
    tracking.forEach(t => {
      const h = habits.find(h=>h.habit_id===t.habit_id);
      if (h) rows.push([t.date, t.habit_id, h.habit_name, h.category, t.completed, t.score]);
    });
    const csv = rows.map(r=>r.join(",")).join("\n");
    const a = document.createElement("a");
    a.href = "data:text/csv;charset=utf-8," + encodeURIComponent(csv);
    a.download = "habits_export.csv"; a.click();
  };

  const fetchAiInsights = async () => {
    setAiLoading(true);
    setActiveTab("progress");
    setProgressSubTab("coach");
    const summary = habits.map(h=>{
      const rows = tracking.filter(t=>t.habit_id===h.habit_id);
      const done = rows.filter(t=>t.completed).length;
      return `${h.habit_name} (${h.category}): ${done}/${rows.length} days completed`;
    }).join("\n");
    try {
      const { data, error } = await supabase.functions.invoke("ai-coach", {
        body: {
          max_tokens: 1000,
          system: "You are a personal performance coach AI. Analyze habit tracking data and return ONLY a JSON array of insights. No markdown, no explanation. Each insight: {icon, label, value, sub, type}. Types: success|warning|info|tip.",
          messages: [{ role:"user", content:`Analyze my 28-day habit tracking:\n${summary}\n\nGive 6 actionable insights as JSON array.` }]
        }
      });
      if (error) throw error;
      const text = data.content?.map(c=>c.text||"").join("") || "[]";
      const clean = text.replace(/```json|```/g,"").trim();
      setAiInsights(JSON.parse(clean));
    } catch (err) {
      console.error("AI INSIGHTS ERROR:", err);
      setAiInsights(localInsights.map(i=>({...i,type:"info"})));
    } finally {
      setAiLoading(false);
    }
  };

  const TABS = [
    { id:"dashboard",    icon:"🏠", label:"Dashboard" },
    { id:"tasks",        icon:"📋", label:"Tasks" },
    { id:"habits",       icon:"🔥", label:"Habits" },
    { id:"planner",      icon:"📅", label:"Planner" },
    { id:"focus",        icon:"⏳", label:"Focus Mode" },
    { id:"progress",     icon:"📊", label:"Analytics" },
    { id:"vault",        icon:"🧠", label:"Knowledge Vault" },
    { id:"challenges",   icon:"🏆", label:"Challenges" },
    { id:"profile",      icon:"👤", label:"Profile" },
  ];

  if (!user) {
    return (
      <>
        <LandingPage onGetStarted={() => setShowLoginModal(true)} />
        {showLoginModal && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1001 }} onClick={() => setShowLoginModal(false)}>
            <div style={{ background: "#111118", border: "1px solid #1e1e2e", borderRadius: 20, padding: 0, width: "auto", overflow: "hidden", position: "relative" }} onClick={e => e.stopPropagation()}>
              <button 
                onClick={() => setShowLoginModal(false)}
                style={{ position: "absolute", top: 15, right: 15, background: "none", border: "none", color: "#5a5a7a", fontSize: 20, cursor: "pointer", fontWeight: "bold", zIndex: 10 }}
              >
                ✕
              </button>
              <Login />
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <div className={`app-shell spatial-shell ${theme === "dark" ? "dark" : ""}`} data-theme={theme} style={{ fontFamily:"'DM Sans', Inter, system-ui, sans-serif", minHeight:"100vh", color:TEXT }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700;800;900&family=DM+Mono:wght@400;500&display=swap');
        * { box-sizing:border-box; margin:0; padding:0; }
        ::-webkit-scrollbar { width:4px; height:4px; }
        ::-webkit-scrollbar-track { background:transparent; }
        ::-webkit-scrollbar-thumb { background:${BORDER}; border-radius:4px; }
        ::-webkit-scrollbar-thumb:hover { background:${MUTED}; }
        button { font-family:inherit; }
        input, select { font-family:inherit; }
        .kpi-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(178px,1fr)); gap:16px; }
        .chart-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:18px; }
        .task-grid { display:grid; grid-template-columns:35% minmax(0,1fr); gap:20px; }
        .profile-grid { display:grid; grid-template-columns:320px minmax(0,1fr); gap:24px; }
        .mobile-stack { display:flex; flex-direction:column; gap:20px; }
        @media(max-width:1040px){ .task-grid, .profile-grid { grid-template-columns:1fr !important; } }
        @media(max-width:900px){ .chart-grid { grid-template-columns:1fr; } }
        @media(max-width:600px){ .kpi-grid { grid-template-columns:1fr; } }
        .nav-item { transition:all 0.15s; }
        .nav-item:hover { background:${SURFACE2} !important; }
        .glow { box-shadow: 0 0 20px ${G}33; }
        .pulse { animation: pulse 2s infinite; }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.6} }
        .fade-in { animation: fadeIn 0.4s ease; }
        @keyframes fadeIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
        .badge-shine { position:relative; overflow:hidden; }
        .badge-shine::after { content:''; position:absolute; top:-50%; left:-60%; width:40%; height:200%; background:linear-gradient(105deg,transparent 40%,rgba(255,255,255,0.08) 50%,transparent 60%); transform:skewX(-15deg); transition:0.6s; }
        .badge-shine:hover::after { left:120%; }
        .mobile-bottom-nav {
          display: none;
        }
        @media(max-width:768px){
          .sidebar { transform:translateX(-100%); }
          .main-content { margin-left:0 !important; padding-bottom:80px !important; }
          .menu-btn { display:none !important; }
          header { height:auto !important; padding:14px 16px !important; align-items:flex-start !important; flex-direction:column !important; gap:14px !important; }
          main { padding:16px !important; }
          .mobile-bottom-nav {
            display: flex;
            position: fixed;
            bottom: 0;
            left: 0;
            right: 0;
            height: 64px;
            background: ${SURFACE};
            border-top: 1px solid ${BORDER};
            z-index: 999;
            align-items: center;
            justify-content: space-around;
            padding-bottom: env(safe-area-inset-bottom);
            box-shadow: 0 -4px 15px rgba(0,0,0,0.15);
          }
          .mobile-bottom-nav-btn {
            background: none;
            border: none;
            color: ${MUTED};
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 4px;
            font-size: 10px;
            font-weight: 700;
            cursor: pointer;
            flex: 1;
            padding: 8px 0;
            transition: all 0.15s;
          }
          .mobile-bottom-nav-btn.active {
            color: ${G};
          }
        }
      `}</style>

      {/* ── Floating Nav Capsule Pill Toolbar (Sidebar) ── */}
      <div className="spatial-pill-nav sidebar" style={{
        transform: sidebarOpen ? "translateX(0)" : undefined,
      }}>
        {/* Top: Logo */}
        <div style={{ display:"flex", justifyContent:"center", alignItems:"center", height:42, width:42, borderRadius:"50%", background:`linear-gradient(135deg,${G},${G2})`, fontSize:18, color:"#000", fontWeight:900 }}>
          ⬡
        </div>

        {/* Middle: Icon buttons list */}
        <div style={{ flex:1, display:"flex", flexDirection:"column", justifyContent:"center", gap:8, width:"100%", alignItems:"center" }}>
          {TABS.map(t => (
            <button key={t.id} className={`spatial-circle-btn nav-item ${activeTab===t.id?"active":""}`}
              onClick={()=>{
                const isLockout = localStorage.getItem(`in_app_lockout_${user.id}`) === "true";
                if (isLockout && isFocusTimerRunning && t.id !== "focus") {
                  triggerToast("🔒 Focus Lockout Active! Complete your timer to unlock dashboard.");
                  return;
                }
                setActiveTab(t.id); 
                setSidebarOpen(false); 
              }}
              style={{
                color: activeTab===t.id ? G : MUTED
              }}>
              <span style={{ fontSize:20 }}>{t.icon}</span>
              <span className="spatial-tooltip">{t.label}</span>
            </button>
          ))}
        </div>

        {/* Bottom: Profile / Level button */}
        <div className="spatial-circle-btn nav-item" onClick={() => setActiveTab("profile")} style={{ width:44, height:44 }}>
          <div style={{
            width:34, height:34, borderRadius:"50%",
            background: `linear-gradient(135deg,#a78bfa,#00ccff)`,
            display:"flex", alignItems:"center", justifyContent:"center",
            fontSize:13, fontWeight:700, color:"#fff"
          }}>
            {user?.email?.charAt(0)?.toUpperCase() || "G"}
          </div>
          <span className="spatial-tooltip">Profile (Lv.{Math.floor(xp/1000)+1})</span>
        </div>
      </div>

      {sidebarOpen && <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.5)", zIndex:150 }} onClick={()=>setSidebarOpen(false)}/>}

      {/* ── Main content (Floating glass viewport) ── */}
      <div className="main-content spatial-viewport">
        {/* Top bar */}
        <header style={{
          padding: "0 0 20px 0",
          borderBottom: `1px solid ${BORDER}44`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 16,
          marginBottom: 20
        }}>
          <div style={{ display:"flex", alignItems:"center", gap:12 }}>
            <button onClick={()=>setSidebarOpen(!sidebarOpen)} style={{ display:"none", background:"none", border:"none", color:TEXT, fontSize:20, cursor:"pointer" }} className="menu-btn">☰</button>
            <div>
              <h1 style={{ fontSize:17, fontWeight:700 }}>{TABS.find(t=>t.id===activeTab)?.label}</h1>
              <p style={{ fontSize:11, color:MUTED }}>{new Date().toLocaleDateString("en",{weekday:"long",year:"numeric",month:"long",day:"numeric"})}</p>
            </div>
          </div>
          <div className="top-actions" style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
            <button onClick={()=>setTheme(theme==="dark"?"light":"dark")} style={{ padding:"8px 14px", borderRadius:8, border:`1px solid ${BORDER}`, background:"transparent", color:MUTED, cursor:"pointer", fontSize:12, fontWeight:500 }}>
              {theme==="dark"?"☀️ Light":"🌙 Dark"}
            </button>
            {!user && (
              <button onClick={signInWithGoogle} style={{ padding:"8px 14px", borderRadius:8, border:"none", background:"#4285F4", color:"#fff", cursor:"pointer", fontSize:12, fontWeight:600 }}>
                🔐 Sign in Google
              </button>
            )}
            {user && (
              <button onClick={signOut} style={{ padding:"8px 14px", borderRadius:8, border:"none", background:"#ef4444", cursor:"pointer", fontSize:12, fontWeight:600, color:"#fff" }}>
                Logout
              </button>
            )}
            <button onClick={()=>setShowTemplates(true)} style={{ padding:"8px 14px", borderRadius:8, border:`1px solid ${BORDER}`, background:"transparent", color:MUTED, cursor:"pointer", fontSize:12, fontWeight:500 }}>📦 Templates</button>
            <button onClick={()=>setShowShareCard(true)} style={{ padding:"8px 14px", borderRadius:8, border:`1px solid ${BORDER}`, background:"transparent", color:MUTED, cursor:"pointer", fontSize:12, fontWeight:500 }}>🔗 Share</button>
            <button onClick={exportCSV} style={{ padding:"8px 14px", borderRadius:8, border:`1px solid ${BORDER}`, background:"transparent", color:MUTED, cursor:"pointer", fontSize:12, fontWeight:500 }}>↓ Export</button>
            <button onClick={fetchAiInsights} style={{ padding:"8px 16px", borderRadius:8, border:"none", background:`linear-gradient(135deg,${G},${G2})`, color:"#000", cursor:"pointer", fontSize:12, fontWeight:700 }}>✦ AI Report</button>
            <button onClick={()=>setShowAddModal(true)} style={{ padding:"8px 14px", borderRadius:8, border:`1px solid ${G}44`, background:`${G}10`, color:G, cursor:"pointer", fontSize:12, fontWeight:600 }}>+ Habit</button>
          </div>
        </header>

        {/* Trial / Freemium Upgrade Header Alert Banner */}
        {!isPro && (
          <div style={{
            background: `linear-gradient(90deg, ${SURFACE2}, ${SURFACE})`,
            borderBottom: `2px solid ${G}66`,

            padding: "8px 28px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            boxShadow: "0 4px 10px rgba(0,0,0,0.05)"
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 13 }}>⭐</span>
              <span style={{ fontSize: 12, color: TEXT, fontWeight: 600 }}>
                {trialDaysRemaining > 0 ? (
                  `PRO TRIAL ACTIVE: ${trialDaysRemaining} days remaining. Upgrade now to secure lifetime wearable syncs & chatbot advisors!`
                ) : (
                  "FREE TIER: Focus mode & Vault notebook are currently locked. Upgrade to Pro to unlock premium suite."
                )}
              </span>
            </div>
            <button
              onClick={navigateToBilling}
              style={{
                padding: "4px 12px",
                borderRadius: 6,
                border: "none",
                background: G,
                color: "#000",
                fontSize: 11,
                fontWeight: 700,
                cursor: "pointer",
                boxShadow: `0 2px 8px ${G}44`
              }}
            >
              Upgrade Now ➔
            </button>
          </div>
        )}

        <main className="dashboard-main" style={{ padding:"28px", maxWidth:1440 }}>

          {/* ── DASHBOARD ── */}
          {activeTab==="dashboard" && (
            <LifeDashboard
              user={user}
              habits={habits}
              tracking={tracking}
              tasks={tasks}
              stats={stats}
              SURFACE={SURFACE}
              SURFACE2={SURFACE2}
              BORDER={BORDER}
              TEXT={TEXT}
              MUTED={MUTED}
              G={G}
              G2={G2}
              onAddHabit={addHabit}
              setActiveThemeSkin={setActiveThemeSkin}
              onSaveProfileName={handleSaveProfileName}
            />
          )}

          {/* ── DAILY PLANNER ── */}
          {activeTab==="planner" && (
            <DailyPlanner
              user={user}
              habits={habits}
              tracking={tracking}
              tasks={tasks}
              selectedDate={selectedDate}
              setSelectedDate={setSelectedDate}
              completeTask={completeTask}
              rescheduleTask={rescheduleTask}
              toggleTracking={toggleTracking}
              SURFACE={SURFACE}
              SURFACE2={SURFACE2}
              BORDER={BORDER}
              TEXT={TEXT}
              MUTED={MUTED}
              G={G}
              G2={G2}
              onAddHabit={addHabit}
              loadTasks={loadTasks}
              awardXp={awardXp}
            />
          )}

          {/* ── HABITS (LOGGING, STACKING & TRACKING) ── */}
          {activeTab==="habits" && (
            <div className="fade-in" style={{ display:"flex", flexDirection:"column", gap:20 }}>
              {/* Local Sub-tabs */}
              <div style={{ display:"flex", gap:12, borderBottom:`1px solid ${BORDER}44`, paddingBottom:12 }}>
                {[
                  { id: "track", label: "✅ Log & Track" },
                  { id: "routines", label: "🔄 Morning & Night Routines" },
                  { id: "stacking", label: "🔗 Stacking & Marketplace" },
                  { id: "run_tracker", label: "🏃‍♂️ GPS Run Tracker" }
                ].map(st => (
                  <button
                    key={st.id}
                    onClick={() => setHabitsSubTab(st.id)}
                    style={{
                      padding:"8px 16px", borderRadius:8, border:"none",
                      background: habitsSubTab===st.id ? `${G}15` : "transparent",
                      color: habitsSubTab===st.id ? G : MUTED, fontWeight:700, fontSize:13, cursor:"pointer",
                      transition: "all 0.2s"
                    }}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              {habitsSubTab === "track" && (
                <div style={{ display:"flex", flexDirection:"column", gap:20 }}>
                  <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                    {CATEGORIES.map(c=>(
                      <button key={c} className="habit-filter" onClick={()=>setFilter(c)} style={{ padding:"6px 14px", borderRadius:8, fontSize:12, fontWeight:600, cursor:"pointer", border:`1px solid ${filter===c?G:BORDER}`, background: filter===c?`${G}20`:"transparent", color: filter===c?G:MUTED, transition:"all 0.15s" }}>{c}</button>
                    ))}
                  </div>

                  <div className="dashboard-card" style={{ background:SURFACE, border:`1px solid ${BORDER}`, borderRadius:16, overflow:"hidden" }}>
                    <div style={{ padding:"16px 20px", borderBottom:`1px solid ${BORDER}`, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                      <span style={{ fontSize:13, fontWeight:600, color:MUTED, letterSpacing:"0.08em", textTransform:"uppercase" }}>Habit List ({filteredHabits.length})</span>
                    </div>
                    {filteredHabits.map((h,i)=>{
                      const rows = tracking.filter(t=>t.habit_id===h.habit_id);
                      const rate = rows.length ? Math.round(rows.filter(t=>t.completed).length/rows.length*100) : 0;
                      return (
                        <div
                          key={h.habit_id}
                          onClick={()=>setSelectedHabit(h)}
                          style={{ display:"flex", alignItems:"center", gap:16, padding:"14px 20px", borderBottom: i<filteredHabits.length-1?`1px solid ${BORDER}`:"none", cursor:"pointer" }}
                        >
                          <div style={{ width:10, height:10, borderRadius:"50%", background:h.color, flexShrink:0 }}/>
                          <div style={{ flex:1 }}>
                            <div style={{ fontSize:14, fontWeight:600, marginBottom:2 }}>{h.habit_name}</div>
                            <div style={{ fontSize:11, color:MUTED }}>{h.category} · {h.target_frequency}</div>
                          </div>
                          <div style={{ width:100, textAlign:"right" }}>
                            <div style={{ fontSize:18, fontWeight:800, color:rate>79?G:rate>49?"#ffd166":"#ef4444", fontVariantNumeric:"tabular-nums" }}>{rate}%</div>
                            <div style={{ height:3, borderRadius:2, background:SURFACE2, marginTop:4 }}>
                              <div style={{ height:"100%", borderRadius:2, width:`${rate}%`, background:rate>79?G:rate>49?"#ffd166":"#ef4444", transition:"width 0.5s" }}/>
                            </div>
                          </div>
                          <button onClick={(e)=>{ e.stopPropagation(); setHabitToDelete(h.habit_id); }} style={{ background:"none", border:"none", color:"#ef444455", cursor:"pointer", fontSize:16, padding:"4px 8px" }}>✕</button>
                        </div>
                      );
                    })}
                  </div>

                  <div className="dashboard-card" style={{ background:SURFACE, border:`1px solid ${BORDER}`, borderRadius:16, padding:24 }}>
                    <div style={{ fontSize:13, fontWeight:600, marginBottom:16, color:MUTED, letterSpacing:"0.08em", textTransform:"uppercase" }}>Completion Matrix — Last 28 Days</div>
                    <HabitGrid habits={filteredHabits} tracking={tracking} onToggle={toggleTracking} G={G} SURFACE2={SURFACE2} TEXT={TEXT}/>
                  </div>
                </div>
              )}

              {habitsSubTab === "routines" && (
                <RoutineBuilder
                  user={user}
                  awardXp={awardXp}
                  selectedDate={selectedDate}
                  SURFACE={SURFACE}
                  SURFACE2={SURFACE2}
                  BORDER={BORDER}
                  TEXT={TEXT}
                  MUTED={MUTED}
                  G={G}
                  G2={G2}
                />
              )}

              {habitsSubTab === "stacking" && (
                <HabitStackingAndMarketplace
                  user={user}
                  habits={habits}
                  onImportHabit={addHabit}
                  SURFACE={SURFACE}
                  SURFACE2={SURFACE2}
                  BORDER={BORDER}
                  TEXT={TEXT}
                  MUTED={MUTED}
                  G={G}
                  G2={G2}
                />
              )}

              {habitsSubTab === "run_tracker" && (
                !isPro ? (
                  <ProPaywall activeTab="gps_tracker" setActiveTab={navigateToBilling} SURFACE={SURFACE} BORDER={BORDER} TEXT={TEXT} MUTED={MUTED} G={G} />
                ) : (
                  <GpsRunTracker
                    user={user}
                    habits={habits}
                    completeHabitForToday={completeHabitForToday}
                    awardXP={(amt) => awardXp(amt, "GPS Run")}
                    triggerToast={triggerToast}
                    SURFACE={SURFACE}
                    SURFACE2={SURFACE2}
                    BORDER={BORDER}
                    TEXT={TEXT}
                    MUTED={MUTED}
                    G={G}
                    G2={G2}
                  />
                )
              )}
            </div>
          )}



          {/* ── TASKS ── */}
          {activeTab==="tasks" && (
            <div style={{ display:"flex", flexDirection:"column", gap:20 }}>
              <div className="kpi-grid">
                {[["Today",filteredTasks.length],["Completed",taskStats.completed],["Overdue",taskStats.overdue],["Success",taskStats.success+"%"]].map((x,i)=>(
                  <div key={i} className="dashboard-card" style={{ background:SURFACE, border:`1px solid ${BORDER}`, borderRadius:16, padding:20 }}>
                    <div style={{ fontSize:12, color:MUTED, marginBottom:6 }}>{x[0]}</div>
                    <h2 style={{ color:TEXT }}>{x[1]}</h2>
                  </div>
                ))}
              </div>

              <div className="task-grid">
                {/* Calendar / Date Picker */}
                <div className="dashboard-card" style={{ display:"flex", flexDirection:"column", gap:16 }}>
                  <CalendarView
                    selectedDate={selectedDate}
                    setSelectedDate={setSelectedDate}
                    SURFACE={SURFACE} SURFACE2={SURFACE2} BORDER={BORDER} TEXT={TEXT} MUTED={MUTED} G={G}
                  />
                  <div style={{ background:SURFACE, border:`1px solid ${BORDER}`, borderRadius:16, padding:16 }}>
                    <div style={{ color:MUTED, fontSize:12 }}>Selected Date</div>
                    <h3 style={{ color:TEXT, marginTop:5 }}>{formatDate(selectedDate)}</h3>
                    <div style={{ marginTop:12, color:G, fontSize:13 }}>📋 {filteredTasks.length} Tasks</div>
                  </div>
                </div>

                {/* Task List */}
                <div className="dashboard-card" style={{ background:SURFACE, border:`1px solid ${BORDER}`, borderRadius:16, padding:20 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
                    <h3 style={{ color:TEXT }}>Tasks</h3>
                    <button onClick={()=>setShowTaskForm(!showTaskForm)} style={{ padding:"8px 14px", borderRadius:8, border:"none", background:`${G}20`, color:G, cursor:"pointer", fontSize:12, fontWeight:600 }}>+ New Task</button>
                  </div>

                  {showTaskForm && (
                    <div style={{ marginBottom:20, padding:20, background:SURFACE2, borderRadius:12, display:"flex", flexDirection:"column", gap:10 }}>
                      <input
                        placeholder="Task title"
                        value={newTask.title}
                        onChange={e=>setNewTask({...newTask,title:e.target.value})}
                        style={{ width:"100%", padding:"10px 14px", borderRadius:10, border:`1px solid ${BORDER}`, background:SURFACE, color:TEXT, fontSize:14 }}
                      />
                      <input
                        type="date"
                        value={newTask.due_date}
                        onChange={e=>setNewTask({...newTask,due_date:e.target.value})}
                        style={{ width:"100%", padding:"10px 14px", borderRadius:10, border:`1px solid ${BORDER}`, background:SURFACE, color:TEXT, fontSize:14 }}
                      />

                      <select
                        value={newTask.priority}
                        onChange={e=>setNewTask({...newTask,priority:e.target.value})}
                        style={{ width:"100%", padding:"10px 14px", borderRadius:10, border:`1px solid ${BORDER}`, background:SURFACE, color:TEXT, fontSize:14 }}
                      >
                        <option>High</option>
                        <option>Medium</option>
                        <option>Low</option>
                      </select>
                      <div style={{ display:"flex", gap:10 }}>
                        <button onClick={()=>setShowTaskForm(false)} style={{ flex:1, padding:"10px", borderRadius:8, border:`1px solid ${BORDER}`, background:"transparent", color:MUTED, cursor:"pointer" }}>Cancel</button>
                        <button onClick={addTask} style={{ flex:2, padding:"10px", borderRadius:8, border:"none", background:`linear-gradient(135deg,${G},${G2})`, color:"#000", cursor:"pointer", fontWeight:700 }}>Save Task</button>
                      </div>
                    </div>
                  )}

                  {filteredTasks.length === 0 && (
                    <p style={{ color:MUTED, fontSize:13, textAlign:"center", padding:"30px 0" }}>No tasks for this date.</p>
                  )}

                  {filteredTasks.map(task => (
                    <div key={task.id} style={{ padding:15, marginBottom:12, borderRadius:12, background:SURFACE2, border:`1px solid ${BORDER}` }}>
                      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                        <div>
                          <h3 style={{ margin:0, fontSize:14, color:TEXT }}>{task.title}</h3>
                          <p style={{ color:MUTED, fontSize:12, marginTop:4 }}>Due: {task.due_date}</p>
                          <p style={{ fontSize:12, marginTop:2, color: task.priority==="High"?"#ef4444":task.priority==="Medium"?"#ffd166":MUTED }}>Priority: {task.priority}</p>
                        </div>
                        {!task.completed
                          ? <button onClick={()=>completeTask(task.id)} style={{ padding:"8px 14px", borderRadius:8, background:G, border:"none", cursor:"pointer", fontWeight:600, color:"#000" }}>Complete</button>
                          : <span style={{ color:G, fontSize:18 }}>✅</span>
                        }
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── FOCUS MODE ── */}
          {activeTab==="focus" && (
            !isPro ? (
              <ProPaywall activeTab={activeTab} setActiveTab={navigateToBilling} SURFACE={SURFACE} BORDER={BORDER} TEXT={TEXT} MUTED={MUTED} G={G} />
            ) : (
              <FocusMode
                user={user}
                tasks={tasks}
                completeTask={completeTask}
                onFocusStateChange={setIsFocusTimerRunning}
                triggerToast={triggerToast}
                SURFACE={SURFACE}
                SURFACE2={SURFACE2}
                BORDER={BORDER}
                TEXT={TEXT}
                MUTED={MUTED}
                G={G}
                G2={G2}
              />
            )
          )}

          {/* ── PROGRESS & ANALYTICS ── */}
          {activeTab==="progress" && (
            <div className="fade-in" style={{ display:"flex", flexDirection:"column", gap:20 }}>
              {/* Local Sub-tabs */}
              <div style={{ display:"flex", gap:12, borderBottom:`1px solid ${BORDER}44`, paddingBottom:12 }}>
                {[
                  { id: "analytics", label: "📈 Analytics & Trends" },
                  { id: "coach", label: "✦ AI Coach Reports" },
                  { id: "reflections", label: "✍️ Daily Reflections" }
                ].map(st => (
                  <button
                    key={st.id}
                    onClick={() => setProgressSubTab(st.id)}
                    style={{
                      padding:"8px 16px", borderRadius:8, border:"none",
                      background: progressSubTab===st.id ? `${G}15` : "transparent",
                      color: progressSubTab===st.id ? G : MUTED, fontWeight:700, fontSize:13, cursor:"pointer",
                      transition: "all 0.2s"
                    }}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              {progressSubTab === "analytics" && (
                <div style={{ display:"flex", flexDirection:"column", gap:24 }}>
                  <div className="chart-grid">
                    <LevelBar xp={xp} xpLog={xpLog} SURFACE={SURFACE} BORDER={BORDER} TEXT={TEXT} MUTED={MUTED} G={G} G2={G2}/>
                    <StreakFreezeCard streak={stats.streak} freezes={streakFreezes} onUseFreeze={useStreakFreeze} SURFACE={SURFACE} BORDER={BORDER} TEXT={TEXT} MUTED={MUTED} G={G}/>
                  </div>

                  {/* Premium Real Analytics Grid */}
                  <div style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
                    gap: 16
                  }}>
                    <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 16, padding: 20 }}>
                      <span style={{ fontSize: 24, display: "block", marginBottom: 8 }}>🏆</span>
                      <span style={{ fontSize: 11, color: MUTED, textTransform: "uppercase", fontWeight: 700 }}>Best Habit</span>
                      <h4 style={{ fontSize: 15, fontWeight: 800, color: TEXT, marginTop: 4, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{localInsights[0]?.value || "None"}</h4>
                      <span style={{ fontSize: 11, color: G, fontWeight: 600 }}>{localInsights[0]?.sub || "0% completion"}</span>
                    </div>

                    <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 16, padding: 20 }}>
                      <span style={{ fontSize: 24, display: "block", marginBottom: 8 }}>📉</span>
                      <span style={{ fontSize: 11, color: MUTED, textTransform: "uppercase", fontWeight: 700 }}>Worst Habit</span>
                      <h4 style={{ fontSize: 15, fontWeight: 800, color: TEXT, marginTop: 4, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{localInsights[1]?.value || "None"}</h4>
                      <span style={{ fontSize: 11, color: "#ef4444", fontWeight: 600 }}>{localInsights[1]?.sub || "0% completion"}</span>
                    </div>

                    <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 16, padding: 20 }}>
                      <span style={{ fontSize: 24, display: "block", marginBottom: 8 }}>📅</span>
                      <span style={{ fontSize: 11, color: MUTED, textTransform: "uppercase", fontWeight: 700 }}>Peak Day</span>
                      <h4 style={{ fontSize: 15, fontWeight: 800, color: TEXT, marginTop: 4 }}>{localInsights[2]?.value || "N/A"}</h4>
                      <span style={{ fontSize: 11, color: MUTED }}>{localInsights[2]?.sub || "No data"}</span>
                    </div>

                    <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 16, padding: 20 }}>
                      <span style={{ fontSize: 24, display: "block", marginBottom: 8 }}>⏱️</span>
                      <span style={{ fontSize: 11, color: MUTED, textTransform: "uppercase", fontWeight: 700 }}>Peak Completion Time</span>
                      <h4 style={{ fontSize: 15, fontWeight: 800, color: TEXT, marginTop: 4 }}>{getPeakCompletionTime(user?.id)}</h4>
                      <span style={{ fontSize: 11, color: MUTED }}>Calculated from completion logs</span>
                    </div>
                  </div>

                  <div className="chart-grid">
                    <div style={{ background:SURFACE, border:`1px solid ${BORDER}`, borderRadius:16, padding:24 }}>
                      <div style={{ fontSize:13, fontWeight:600, marginBottom:20, color:MUTED, letterSpacing:"0.08em", textTransform:"uppercase" }}>Daily Performance</div>
                      <ResponsiveContainer width="100%" height={220}>
                        <BarChart data={barData} barSize={16}>
                          <CartesianGrid strokeDasharray="2 4" stroke={BORDER} vertical={false}/>
                          <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill:MUTED,fontSize:11}}/>
                          <YAxis axisLine={false} tickLine={false} tick={{fill:MUTED,fontSize:11}} domain={[0,100]}/>
                          <Tooltip content={<CustomTooltip/>}/>
                          <Bar dataKey="pct" radius={[6,6,0,0]}>
                            {barData.map((e,i)=><Cell key={i} fill={e.pct>79?G:e.pct>49?G2:"#1a2e1e"}/>)}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                    <div style={{ background:SURFACE, border:`1px solid ${BORDER}`, borderRadius:16, padding:24 }}>
                      <div style={{ fontSize:13, fontWeight:600, marginBottom:20, color:MUTED, letterSpacing:"0.08em", textTransform:"uppercase" }}>7-Day Trend</div>
                      <ResponsiveContainer width="100%" height={220}>
                        <LineChart data={lineData}>
                          <CartesianGrid strokeDasharray="2 4" stroke={BORDER} vertical={false}/>
                          <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill:MUTED,fontSize:11}}/>
                          <YAxis axisLine={false} tickLine={false} tick={{fill:MUTED,fontSize:11}} domain={[0,100]}/>
                          <Tooltip content={<CustomTooltip/>}/>
                          <Line type="monotone" dataKey="score" stroke={G} strokeWidth={2.5} dot={{fill:G,r:4,strokeWidth:2,stroke:BG}}/>
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div style={{ background:SURFACE, border:`1px solid ${BORDER}`, borderRadius:16, padding:24 }}>
                    <div style={{ fontSize:13, fontWeight:600, marginBottom:16, color:MUTED, letterSpacing:"0.08em", textTransform:"uppercase" }}>Category Completion</div>
                    {categoryStats.length === 0 ? (
                      <p style={{ color:MUTED, fontSize:13 }}>Add habits across categories to see this chart.</p>
                    ) : (
                      <ResponsiveContainer width="100%" height={280}>
                        <RadarChart data={categoryStats}>
                          <PolarGrid stroke={BORDER}/>
                          <PolarAngleAxis dataKey="category" tick={{ fill:MUTED, fontSize:12 }}/>
                          <PolarRadiusAxis angle={30} domain={[0,100]} tick={{ fill:MUTED, fontSize:10 }}/>
                          <Radar dataKey="rate" stroke={G} fill={G} fillOpacity={0.25}/>
                          <Tooltip content={<CustomTooltip/>}/>
                        </RadarChart>
                      </ResponsiveContainer>
                    )}
                    <div style={{ display:"flex", flexWrap:"wrap", gap:14, marginTop:10 }}>
                      {categoryStats.map(c=>(
                        <div key={c.category} style={{ fontSize:12, color:MUTED }}>
                          <span style={{ color:TEXT, fontWeight:700 }}>{c.category}:</span> {c.rate}%
                        </div>
                      ))}
                    </div>
                  </div>

                  <div style={{ background:SURFACE, border:`1px solid ${BORDER}`, borderRadius:16, padding:24 }}>
                    <div style={{ fontSize:13, fontWeight:600, marginBottom:16, color:MUTED, letterSpacing:"0.08em", textTransform:"uppercase" }}>Habit Completion Heatmap</div>
                    <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                      {habits.map(h=>{
                        const days = [...new Set(tracking.map(t=>t.date))].sort().slice(-28);
                        return (
                          <div key={h.habit_id} style={{ display:"flex", gap:8, alignItems:"center" }}>
                            <div style={{ width:130, fontSize:11, color:TEXT, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", flexShrink:0 }}>{h.habit_name}</div>
                            <div style={{ display:"flex", gap:3, flex:1, flexWrap:"nowrap", overflow:"hidden" }}>
                              {days.map(d=>{
                                const done = tracking.find(t=>t.habit_id===h.habit_id&&t.date===d)?.completed;
                                return <div key={d} style={{ flex:"0 0 20px", height:20, borderRadius:5, background:done?h.color:SURFACE2, border:`1px solid ${BORDER}` }}/>;
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div style={{ background:SURFACE, border:`1px solid ${BORDER}`, borderRadius:16, padding:24 }}>
                    <div style={{ fontSize:13, fontWeight:600, marginBottom:20, color:MUTED, letterSpacing:"0.08em", textTransform:"uppercase" }}>Consistency Graph</div>
                    <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
                      {habits.map(h=>{
                        const rows = tracking.filter(t=>t.habit_id===h.habit_id);
                        const rate = rows.length?Math.round(rows.filter(t=>t.completed).length/rows.length*100):0;
                        return (
                          <div key={h.habit_id} style={{ display:"flex", gap:14, alignItems:"center" }}>
                            <div style={{ width:140, fontSize:13, fontWeight:500, flexShrink:0, color:TEXT }}>{h.habit_name}</div>
                            <div style={{ flex:1, height:8, background:SURFACE2, borderRadius:4, overflow:"hidden" }}>
                              <div style={{ height:"100%", width:`${rate}%`, background:`linear-gradient(90deg,${h.color}88,${h.color})`, borderRadius:4, transition:"width 1s" }}/>
                            </div>
                            <div style={{ fontSize:13, fontWeight:700, color:h.color, width:36, textAlign:"right" }}>{rate}%</div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {progressSubTab === "coach" && (
                <div style={{ display:"flex", flexDirection:"column", gap:20 }}>
                  <div style={{ background:`${G}08`, border:`1px solid ${G}33`, borderRadius:16, padding:24, display:"flex", gap:16, alignItems:"center", flexWrap:"wrap" }}>
                    <div style={{ fontSize:32 }}>✦</div>
                    <div>
                      <div style={{ fontSize:16, fontWeight:700, color:G, marginBottom:4 }}>AI Performance Coach</div>
                      <div style={{ fontSize:13, color:MUTED }}>Powered by Claude · Analyzes your habit patterns and generates personalized recommendations</div>
                    </div>
                    <button onClick={fetchAiInsights} disabled={aiLoading} style={{ marginLeft:"auto", flexShrink:0, padding:"10px 20px", borderRadius:10, border:"none", background:`linear-gradient(135deg,${G},${G2})`, color:"#000", cursor:"pointer", fontSize:13, fontWeight:700, opacity:aiLoading?0.5:1 }}>
                      {aiLoading ? "Analyzing…" : "↺ Refresh"}
                    </button>
                  </div>

                  {aiLoading && (
                    <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
                      {[1,2,3,4,5,6].map(i=>(<div key={i} style={{ background:SURFACE, borderRadius:12, padding:20, height:80, border:`1px solid ${BORDER}` }} className="pulse"/>))}
                    </div>
                  )}

                  {!aiLoading && aiInsights && (
                    <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))", gap:14 }}>
                      {aiInsights.map((ins,i)=>{
                        const typeColor = ins.type==="success"?G:ins.type==="warning"?"#ffd166":ins.type==="tip"?"#a78bfa":"#00ccff";
                        return (
                          <div key={i} style={{ background:SURFACE, border:`1px solid ${typeColor}33`, borderRadius:14, padding:"20px 22px", borderLeft:`3px solid ${typeColor}` }}>
                            <div style={{ fontSize:24, marginBottom:10 }}>{ins.icon}</div>
                            <div style={{ fontSize:11, color:typeColor, fontWeight:600, letterSpacing:"0.08em", textTransform:"uppercase", marginBottom:6 }}>{ins.label}</div>
                            <div style={{ fontSize:15, fontWeight:700, marginBottom:6, color:TEXT }}>{ins.value}</div>
                            <div style={{ fontSize:12, color:MUTED, lineHeight:1.5 }}>{ins.sub}</div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {!aiLoading && !aiInsights && (
                    <div style={{ textAlign:"center", padding:"60px 0", color:MUTED }}>
                      <div style={{ fontSize:40, marginBottom:12 }}>✦</div>
                      <div style={{ fontSize:16, fontWeight:600, marginBottom:8 }}>No insights yet</div>
                      <div style={{ fontSize:13 }}>Click "AI Report" or "Refresh" to generate insights</div>
                    </div>
                  )}

                  <div className="chart-grid">
                    <AiCoachPanel habits={habits} tracking={tracking} SURFACE={SURFACE} SURFACE2={SURFACE2} BORDER={BORDER} TEXT={TEXT} MUTED={MUTED} G={G} G2={G2}/>
                    <WeeklyReviewCard habits={habits} tracking={tracking} SURFACE={SURFACE} SURFACE2={SURFACE2} BORDER={BORDER} TEXT={TEXT} MUTED={MUTED} G={G} G2={G2}/>
                  </div>
                  <SmartSuggestionsCard habits={habits} onAdd={addSuggestedHabit} SURFACE={SURFACE} SURFACE2={SURFACE2} BORDER={BORDER} TEXT={TEXT} MUTED={MUTED} G={G} G2={G2}/>
                </div>
              )}

              {progressSubTab === "reflections" && (
                <DailyJournal
                  journal={journal}
                  setJournal={setJournal}
                  onSave={()=>alert("Reflection saved for today.")}
                  SURFACE={SURFACE} SURFACE2={SURFACE2} BORDER={BORDER} TEXT={TEXT} MUTED={MUTED} G={G}
                />
              )}
            </div>
          )}

          {/* ── KNOWLEDGE VAULT ── */}
          {activeTab==="vault" && (
            !isPro ? (
              <ProPaywall activeTab={activeTab} setActiveTab={navigateToBilling} SURFACE={SURFACE} BORDER={BORDER} TEXT={TEXT} MUTED={MUTED} G={G} />
            ) : (
              <KnowledgeVault
                user={user}
                SURFACE={SURFACE}
                SURFACE2={SURFACE2}
                BORDER={BORDER}
                TEXT={TEXT}
                MUTED={MUTED}
                G={G}
                G2={G2}
              />
            )
          )}



          {/* ── CHALLENGES ── */}
          {activeTab==="challenges" && (
            <div className="fade-in">
              <ChallengesPanel
                challenges={challenges}
                onStart={startChallenge}
                onDelete={deleteChallenge}
                SURFACE={SURFACE}
                SURFACE2={SURFACE2}
                BORDER={BORDER}
                TEXT={TEXT}
                MUTED={MUTED}
                G={G}
                G2={G2}
              />
            </div>
          )}

          {/* ── PROFILE ── */}
          {activeTab==="profile" && (
            <div className="fade-in" style={{ display:"flex", flexDirection:"column", gap:20 }}>
              {/* Local Sub-tabs */}
              <div style={{ display:"flex", gap:12, borderBottom:`1px solid ${BORDER}44`, paddingBottom:12 }}>
                {[
                  { id: "details", label: "👤 My Account" },
                  { id: "achievements", label: "🏆 Achievements" },
                  { id: "shop", label: "🛍️ Billing & Theme Shop" },
                  { id: "settings", label: "⚙️ Settings" }
                ].map(st => (
                  <button
                    key={st.id}
                    onClick={() => setProfileSubTab(st.id)}
                    style={{
                      padding:"8px 16px", borderRadius:8, border:"none",
                      background: profileSubTab===st.id ? `${G}15` : "transparent",
                      color: profileSubTab===st.id ? G : MUTED, fontWeight:700, fontSize:13, cursor:"pointer",
                      transition: "all 0.2s"
                    }}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              {profileSubTab === "details" && (
                <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(320px, 1fr))", gap:24 }}>
                  {/* Account Editor */}
                  <div style={{ background:SURFACE, border:`1px solid ${BORDER}`, borderRadius:16, padding:24, display:"flex", flexDirection:"column", gap:18 }}>
                    <h3 style={{ color:TEXT, fontSize:16 }}>👤 Account Information</h3>
                    <div>
                      <label style={{ fontSize:11, color:MUTED, fontWeight:600, letterSpacing:"0.08em", textTransform:"uppercase", display:"block", marginBottom:6 }}>Email Address</label>
                      <input
                        disabled
                        value={user?.email || ""}
                        style={{ width:"100%", padding:"10px 14px", borderRadius:10, border:`1px solid ${BORDER}`, background:SURFACE2, color:MUTED, fontSize:14, outline:"none", cursor:"not-allowed" }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize:11, color:MUTED, fontWeight:600, letterSpacing:"0.08em", textTransform:"uppercase", display:"block", marginBottom:6 }}>Display Name</label>
                      <input
                        value={profileName}
                        onChange={e => setProfileName(e.target.value)}
                        placeholder="Enter your name"
                        style={{ width:"100%", padding:"10px 14px", borderRadius:10, border:`1px solid ${BORDER}`, background:SURFACE2, color:TEXT, fontSize:14, outline:"none" }}
                      />
                    </div>
                    <button
                      onClick={saveProfile}
                      style={{ padding:"10px 20px", borderRadius:10, border:"none", background:`linear-gradient(135deg,${G},${G2})`, color:"#000", cursor:"pointer", fontSize:13, fontWeight:700, marginTop:10 }}
                    >
                      Save Profile
                    </button>
                  </div>

                  {/* Stats Grid */}
                  <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
                    <h3 style={{ color:TEXT, fontSize:16 }}>📈 Statistics Summary</h3>
                    <div style={{ display:"grid", gridTemplateColumns:"repeat(2, 1fr)", gap:16 }}>
                      <KpiCard label="Current Streak" value={`${stats.streak}d`} accent={G}           SURFACE={SURFACE} BORDER={BORDER} MUTED={MUTED} G={G}/>
                      <KpiCard label="Longest Streak" value={`${stats.longest}d`} accent="#ffd166"    SURFACE={SURFACE} BORDER={BORDER} MUTED={MUTED} G={G}/>
                      <KpiCard label="Total Habits"   value={habits.length}       accent="#00ccff"    SURFACE={SURFACE} BORDER={BORDER} MUTED={MUTED} G={G}/>
                      <KpiCard label="Completed logs" value={stats.total}         accent="#ff6b9d"    SURFACE={SURFACE} BORDER={BORDER} MUTED={MUTED} G={G}/>
                    </div>
                  </div>
                </div>
              )}

              {profileSubTab === "achievements" && (
                <div style={{ background:SURFACE, border:`1px solid ${BORDER}`, borderRadius:16, padding:24 }}>
                  <h3 style={{ color:TEXT, fontSize:16, marginBottom:6 }}>🏆 Achievements & Badges</h3>
                  <p style={{ color:MUTED, fontSize:12, marginBottom:20 }}>Earn badges by hitting consistency streaks and finishing tasks.</p>
                  
                  <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(180px, 1fr))", gap:16 }}>
                    {BADGES.map(badge => {
                      let earned = badge.earned;
                      if (badge.id === 1 && stats.streak >= 7) earned = true;
                      if (badge.id === 6 && stats.streak >= 30) earned = true;
                      
                      return (
                        <div
                          key={badge.id}
                          className="badge-shine"
                          style={{
                            background: SURFACE2,
                            border: `1px solid ${earned ? G : BORDER}`,
                            borderRadius:12,
                            padding:20,
                            textAlign:"center",
                            opacity: earned ? 1 : 0.4,
                            filter: earned ? "none" : "grayscale(80%)",
                            transition: "all 0.2s"
                          }}
                        >
                          <div style={{ fontSize:40, marginBottom:10 }}>{badge.icon}</div>
                          <div style={{ fontSize:13, fontWeight:700, color:TEXT, marginBottom:4 }}>{badge.name}</div>
                          <div style={{ fontSize:10, color: earned ? G : MUTED, fontWeight:600 }}>
                            {earned ? "✓ Earned" : "🔒 Locked"}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {profileSubTab === "shop" && (
                <SaaSControlsAndShop
                  user={user}
                  xp={xp}
                  setXp={setXp}
                  isPro={isPro}
                  setIsPro={setIsPro}
                  activeThemeSkin={activeThemeSkin}
                  setActiveThemeSkin={setActiveThemeSkin}
                  SURFACE={SURFACE}
                  SURFACE2={SURFACE2}
                  BORDER={BORDER}
                  TEXT={TEXT}
                  MUTED={MUTED}
                  G={G}
                  G2={G2}
                />
              )}

              {profileSubTab === "settings" && (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 24 }} className="fade-in">
                  {/* Appearance card */}
                  <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 16, padding: 24, display: "flex", flexDirection: "column", gap: 14 }}>
                    <h3 style={{ color: TEXT, fontSize: 16 }}>🎨 Appearance & Skin</h3>
                    <p style={{ color: MUTED, fontSize: 12 }}>Change how your command center dashboard looks.</p>
                    
                    <div>
                      <label style={{ fontSize: 11, color: MUTED, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", display: "block", marginBottom: 6 }}>Dashboard Theme Skin</label>
                      <select 
                        value={activeThemeSkin}
                        onChange={e => {
                          setActiveThemeSkin(e.target.value);
                          localStorage.setItem(`active_skin_${user.id}`, e.target.value);
                        }}
                        style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT, fontSize: 14 }}
                      >
                        <option value="default">Classic Mint (Default)</option>
                        <option value="cyberpunk">Cyberpunk Neon 💜</option>
                        <option value="amber">Autumn Amber 🍂</option>
                        <option value="rose">Rose Gold 🌸</option>
                        <option value="emerald">Emerald Glass 💎</option>
                      </select>
                    </div>

                    <div>
                      <label style={{ fontSize: 11, color: MUTED, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", display: "block", marginBottom: 6 }}>Color Mode</label>
                      <button 
                        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                        style={{ width: "100%", padding: "12px", borderRadius: 10, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT, fontWeight: 700, cursor: "pointer", fontSize: 13 }}
                      >
                        Toggle {theme === "dark" ? "☀️ Light Mode" : "🌙 Dark Mode"}
                      </button>
                    </div>
                  </div>

                  {/* Notifications preferences card */}
                  <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 16, padding: 24, display: "flex", flexDirection: "column", gap: 14 }}>
                    <h3 style={{ color: TEXT, fontSize: 16 }}>⏰ Notifications & Reminders</h3>
                    <p style={{ color: MUTED, fontSize: 12 }}>Configure when and how you want alerts sent to your device.</p>
                    
                    <div style={{ display: "flex", alignItems: "center", justifyStyle: "space-between" }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: TEXT, marginRight: 20 }}>Enable Local Reminders</span>
                      <button
                        onClick={() => setRemindersEnabled(!remindersEnabled)}
                        style={{
                          width: 50, height: 24, borderRadius: 12, border: "none",
                          background: remindersEnabled ? G : BORDER, position: "relative", cursor: "pointer"
                        }}
                      >
                        <div style={{
                          width: 18, height: 18, borderRadius: "50%", background: "#fff",
                          position: "absolute", top: 3, left: remindersEnabled ? 28 : 4, transition: "left 0.2s"
                        }} />
                      </button>
                    </div>

                    {remindersEnabled && (
                      <>
                        <div style={{ marginTop: 10 }}>
                          <label style={{ fontSize: 11, color: MUTED, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", display: "block", marginBottom: 6 }}>Daily Habit Alert Time</label>
                          <input 
                            type="time" 
                            value={habitReminderTime} 
                            onChange={e => setHabitReminderTime(e.target.value)}
                            style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT, fontSize: 14 }}
                          />
                        </div>

                        <div style={{ marginTop: 10 }}>
                          <label style={{ fontSize: 11, color: MUTED, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", display: "block", marginBottom: 6 }}>Task Alert Offset</label>
                          <select 
                            value={taskReminderOffset} 
                            onChange={e => setTaskReminderOffset(parseInt(e.target.value))}
                            style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT, fontSize: 14 }}
                          >
                            <option value="15">15 Minutes before</option>
                            <option value="30">30 Minutes before</option>
                            <option value="60">1 Hour before</option>
                            <option value="120">2 Hours before</option>
                          </select>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Account Security & Privacy card */}
                  <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 16, padding: 24, display: "flex", flexDirection: "column", gap: 14 }}>
                    <h3 style={{ color: TEXT, fontSize: 16 }}>🔒 Security & Data Privacy</h3>
                    <p style={{ color: MUTED, fontSize: 12 }}>Administer credentials recovery and personal backup files.</p>
                    
                    <div>
                      <label style={{ fontSize: 11, color: MUTED, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", display: "block", marginBottom: 6 }}>Authentication Links</label>
                      <button 
                        onClick={async () => {
                          const { error } = await supabase.auth.resetPasswordForEmail(user.email, { redirectTo: window.location.origin });
                          if (error) alert(error.message);
                          else alert("Password reset verification email dispatched!");
                        }}
                        style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT, cursor: "pointer", fontSize: 12, fontWeight: 700 }}
                      >
                        Request Password Reset Email
                      </button>
                    </div>

                    <div>
                      <label style={{ fontSize: 11, color: MUTED, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", display: "block", marginBottom: 6 }}>Data Actions</label>
                      <div style={{ display: "flex", gap: 10 }}>
                        <button 
                          onClick={exportCSV}
                          style={{ flex: 1, padding: "10px", borderRadius: 10, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT, cursor: "pointer", fontSize: 12, fontWeight: 700 }}
                        >
                          Export CSV Data
                        </button>
                        <button 
                          onClick={() => {
                            if (window.confirm("Danger: Clear all local offline cache now? This resets offline logs.")) {
                              localStorage.clear();
                              alert("Local Cache cleared. Reload page to sync back from server.");
                              window.location.reload();
                            }
                          }}
                          style={{ flex: 1, padding: "10px", borderRadius: 10, border: "none", background: "#ef444422", color: "#ef4444", cursor: "pointer", fontSize: 12, fontWeight: 700 }}
                        >
                          Clear Offline Cache
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

        </main>
      </div>

      {selectedHabit && (
        <HabitDetails
          habit={selectedHabit}
          tracking={tracking}
          notes={habitNotes}
          onSaveNote={saveHabitNote}
          onClose={()=>setSelectedHabit(null)}
          SURFACE={SURFACE} SURFACE2={SURFACE2} BORDER={BORDER} TEXT={TEXT} MUTED={MUTED}
        />
      )}

      {/* ── Add Habit Modal ── */}
      {showAddModal && (
        <Modal onClose={()=>setShowAddModal(false)} SURFACE={SURFACE} BORDER={BORDER}>
          <h2 style={{ fontSize:18, fontWeight:800, marginBottom:20, color:TEXT }}>Add New Habit</h2>
          <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
            <div>
              <label style={{ fontSize:11, color:MUTED, fontWeight:600, letterSpacing:"0.08em", textTransform:"uppercase", display:"block", marginBottom:6 }}>Habit Name</label>
              <input value={newHabit.habit_name} onChange={e=>setNewHabit(p=>({...p,habit_name:e.target.value}))} placeholder="e.g. Morning Run"
                style={{ width:"100%", padding:"10px 14px", borderRadius:10, border:`1px solid ${BORDER}`, background:SURFACE2, color:TEXT, fontSize:14, outline:"none" }}/>
            </div>
            <div>
              <label style={{ fontSize:11, color:MUTED, fontWeight:600, letterSpacing:"0.08em", textTransform:"uppercase", display:"block", marginBottom:6 }}>Category</label>
              <select value={newHabit.category} onChange={e=>setNewHabit(p=>({...p,category:e.target.value}))}
                style={{ width:"100%", padding:"10px 14px", borderRadius:10, border:`1px solid ${BORDER}`, background:SURFACE2, color:TEXT, fontSize:14, outline:"none" }}>
                {CATEGORIES.filter(c=>c!=="All").map(c=><option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize:11, color:MUTED, fontWeight:600, letterSpacing:"0.08em", textTransform:"uppercase", display:"block", marginBottom:6 }}>Color</label>
              <div style={{ display:"flex", gap:10 }}>
                {[G,"#00ccff","#ff6b9d","#ffd166","#a78bfa","#f97316"].map(c=>(
                  <button key={c} onClick={()=>setNewHabit(p=>({...p,color:c}))} style={{ width:28, height:28, borderRadius:"50%", background:c, border:newHabit.color===c?`3px solid ${TEXT}`:"3px solid transparent", cursor:"pointer" }}/>
                ))}
              </div>
            </div>
            <div style={{ display:"flex", gap:10, marginTop:8 }}>
              <button onClick={()=>setShowAddModal(false)} style={{ flex:1, padding:"11px", borderRadius:10, border:`1px solid ${BORDER}`, background:"transparent", color:MUTED, cursor:"pointer", fontSize:14 }}>Cancel</button>
              <button onClick={()=>addHabit()} style={{ flex:2, padding:"11px", borderRadius:10, border:"none", background:`linear-gradient(135deg,${G},${G2})`, color:"#000", cursor:"pointer", fontSize:14, fontWeight:700 }}>Add Habit</button>
            </div>
          </div>
        </Modal>
      )}

      {/* ── Habit Templates Modal ── (Feature 14) */}
      {showTemplates && (
        <TemplatesModal
          onImport={importTemplate}
          onClose={()=>setShowTemplates(false)}
          SURFACE={SURFACE} SURFACE2={SURFACE2} BORDER={BORDER} TEXT={TEXT} MUTED={MUTED} G={G} G2={G2}
        />
      )}

      {/* ── Share Achievement Card Modal ── (Feature 10) */}
      {showShareCard && (
        <ShareCardModal
          stats={stats}
          topHabit={topHabit}
          onClose={()=>setShowShareCard(false)}
          SURFACE={SURFACE} BORDER={BORDER} TEXT={TEXT} MUTED={MUTED} G={G} G2={G2}
        />
      )}

      {/* ── Delete Habit Modal ── */}
      {habitToDelete && (
        <Modal onClose={()=>setHabitToDelete(null)} SURFACE={SURFACE} BORDER={BORDER}>
          <h2 style={{ fontSize:18, fontWeight:800, marginBottom:20, color:TEXT }}>Delete Habit</h2>
          <p style={{ color:MUTED, marginBottom:20 }}>Are you sure you want to delete this habit? This cannot be undone.</p>
          <div style={{ display:"flex", gap:10 }}>
            <button onClick={()=>setHabitToDelete(null)} style={{ flex:1, padding:"11px", borderRadius:10, border:`1px solid ${BORDER}`, background:"transparent", color:MUTED, cursor:"pointer" }}>Cancel</button>
            <button onClick={()=>deleteHabit(habitToDelete)} style={{ flex:1, padding:"11px", borderRadius:10, border:"none", background:"#ef4444", color:"#fff", cursor:"pointer", fontWeight:700 }}>Delete</button>
          </div>
        </Modal>
      )}

      {/* ── Reset Password Modal ── */}
      {showResetPasswordModal && (
        <Modal onClose={() => setShowResetPasswordModal(false)} SURFACE={SURFACE} BORDER={BORDER}>
          <h2 style={{ fontSize:18, fontWeight:800, marginBottom:20, color:TEXT }}>🔒 Reset Password</h2>
          <p style={{ color:MUTED, marginBottom:16, fontSize:13 }}>Please enter your new password below to update your account access.</p>
          <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
            <div>
              <label style={{ fontSize:11, color:MUTED, fontWeight:600, letterSpacing:"0.08em", textTransform:"uppercase", display:"block", marginBottom:6 }}>New Password</label>
              <input 
                type="password"
                value={newPassword} 
                onChange={e => setNewPassword(e.target.value)} 
                placeholder="Enter new password"
                style={{ width:"100%", padding:"10px 14px", borderRadius:10, border:`1px solid ${BORDER}`, background:SURFACE2, color:TEXT, fontSize:14, outline:"none" }}
              />
            </div>
            <div style={{ display:"flex", gap:10, marginTop:8 }}>
              <button onClick={() => setShowResetPasswordModal(false)} style={{ flex:1, padding:"11px", borderRadius:10, border:`1px solid ${BORDER}`, background:"transparent", color:MUTED, cursor:"pointer", fontSize:14 }}>Cancel</button>
              <button onClick={handleUpdatePassword} style={{ flex:2, padding:"11px", borderRadius:10, border:"none", background:`linear-gradient(135deg,${G},${G2})`, color:"#000", cursor:"pointer", fontSize:14, fontWeight:700 }}>Update Password</button>
            </div>
          </div>
        </Modal>
      )}

      {/* ── Onboarding Wizard Modal ── */}
      {showOnboarding && (
        <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.85)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:2000 }}>
          <div style={{ background:SURFACE, border:`1px solid ${BORDER}`, borderRadius:24, padding:32, width:480, maxWidth:"90vw", boxShadow:"0 20px 50px rgba(0,0,0,0.5)", display:"flex", flexDirection:"column", gap:20 }}>
            <div style={{ display:"flex", alignItems:"center", gap:10 }}>
              <div style={{ width:32, height:32, borderRadius:10, background:`linear-gradient(135deg,${G},${G2})`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, fontWeight:800 }}>⬡</div>
              <div>
                <h2 style={{ fontSize:18, fontWeight:800, color:TEXT }}>Welcome to HabitOS</h2>
                <div style={{ fontSize:10, color:G, fontWeight:700, textTransform:"uppercase", letterSpacing:"1px" }}>Step {onboardingStep} of 3</div>
              </div>
            </div>

            {onboardingStep === 1 && (
              <div style={{ display:"flex", flexDirection:"column", gap:14 }} className="fade-in">
                <h3 style={{ fontSize:15, fontWeight:700, color:TEXT }}>What is your primary focus goal?</h3>
                <p style={{ color:MUTED, fontSize:12 }}>We will recommend starter habits to help you build momentum.</p>
                <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                  {["Fitness", "Productivity", "Learning", "Weight Loss", "Custom"].map(goal => (
                    <button
                      key={goal}
                      onClick={() => {
                        setOnboardingGoal(goal);
                        setOnboardingStarterHabits(ONBOARDING_STARTERS[goal] || []);
                        setOnboardingStep(2);
                      }}
                      style={{
                        padding:"14px", borderRadius:12, border:`1px solid ${BORDER}`,
                        background: SURFACE2, color: TEXT, textAlign: "left", cursor: "pointer",
                        fontWeight: 700, fontSize:14, display:"flex", justifyContent:"space-between", alignItems:"center",
                        transition: "all 0.2s"
                      }}
                    >
                      <span>{goal === "Fitness" ? "🏃‍♂️ Fitness" : goal === "Productivity" ? "⚡ Productivity" : goal === "Learning" ? "📚 Learning" : goal === "Weight Loss" ? "⚖️ Weight Loss" : "⚙️ Custom"}</span>
                      <span>➔</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {onboardingStep === 2 && (
              <div style={{ display:"flex", flexDirection:"column", gap:14 }} className="fade-in">
                <h3 style={{ fontSize:15, fontWeight:700, color:TEXT }}>Choose your Starter Habits</h3>
                <p style={{ color:MUTED, fontSize:12 }}>Select the habits you want to begin tracking immediately.</p>
                
                {onboardingGoal !== "Custom" ? (
                  <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                    {(ONBOARDING_STARTERS[onboardingGoal] || []).map((h, i) => {
                      const isSelected = onboardingStarterHabits.some(item => item.habit_name === h.habit_name);
                      return (
                        <div
                          key={i}
                          onClick={() => {
                            if (isSelected) {
                              setOnboardingStarterHabits(prev => prev.filter(item => item.habit_name !== h.habit_name));
                            } else {
                              setOnboardingStarterHabits(prev => [...prev, h]);
                            }
                          }}
                          style={{
                            padding:"12px 16px", borderRadius:12, border:`1px solid ${isSelected ? G : BORDER}`,
                            background: isSelected ? `${G}10` : SURFACE2, color: TEXT, cursor: "pointer",
                            fontSize:13, fontWeight:600, display:"flex", alignItems:"center", gap:12
                          }}
                        >
                          <input type="checkbox" checked={isSelected} readOnly style={{ accentColor: G }} />
                          <span>{h.habit_name}</span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div>
                    <label style={{ fontSize:11, color:MUTED, fontWeight:600, letterSpacing:"0.08em", textTransform:"uppercase", display:"block", marginBottom:6 }}>Custom Habit Name</label>
                    <input
                      value={customStarterHabit}
                      onChange={e => setCustomStarterHabit(e.target.value)}
                      placeholder="e.g. Code 1 hour daily"
                      style={{ width:"100%", padding:"12px 14px", borderRadius:10, border:`1px solid ${BORDER}`, background:SURFACE2, color:TEXT, fontSize:14 }}
                    />
                  </div>
                )}

                <div style={{ display:"flex", gap:10, marginTop:10 }}>
                  <button
                    onClick={() => setOnboardingStep(1)}
                    style={{ flex:1, padding:"12px", borderRadius:10, border:`1px solid ${BORDER}`, background:"transparent", color:MUTED, cursor:"pointer", fontWeight:700, fontSize:13 }}
                  >
                    Back
                  </button>
                  <button
                    onClick={() => setOnboardingStep(3)}
                    style={{ flex:2, padding:"12px", borderRadius:10, border:"none", background:`linear-gradient(135deg,${G},${G2})`, color:"#000", cursor:"pointer", fontWeight:700, fontSize:13 }}
                  >
                    Continue
                  </button>
                </div>
              </div>
            )}

            {onboardingStep === 3 && (
              <div style={{ display:"flex", flexDirection:"column", gap:14, textAlign:"center" }} className="fade-in">
                <span style={{ fontSize:48 }}>🚀</span>
                <h3 style={{ fontSize:16, fontWeight:800, color:TEXT }}>Ready to Activate Dashboard</h3>
                <p style={{ color:MUTED, fontSize:13, lineHeight:1.5 }}>
                  Clicking activate will set up your workspace tabs, add your starter habits, and grant you a sign-up experience reward of <strong>200 XP</strong>.
                </p>

                <div style={{ display:"flex", gap:10, marginTop:10 }}>
                  <button
                    onClick={() => setOnboardingStep(2)}
                    style={{ flex:1, padding:"12px", borderRadius:10, border:`1px solid ${BORDER}`, background:"transparent", color:MUTED, cursor:"pointer", fontWeight:700, fontSize:13 }}
                  >
                    Back
                  </button>
                  <button
                    onClick={handleOnboardingComplete}
                    style={{ flex:2, padding:"12px", borderRadius:10, border:"none", background:G, color:"#000", cursor:"pointer", fontWeight:800, fontSize:13 }}
                  >
                    Activate Dashboard
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Wearable Sync Toast Banner */}
      {toast && (
        <div style={{
          position: "fixed",
          top: "20px",
          right: "20px",
          background: SURFACE,
          border: `2px solid ${G}`,
          boxShadow: `0 10px 30px rgba(0,0,0,0.3), 0 0 15px ${G}44`,
          padding: "16px 20px",
          borderRadius: "16px",
          zIndex: 9999,
          maxWidth: "400px",
          display: "flex",
          alignItems: "center",
          gap: 12,
          animation: "fadeInUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) both"
        }}>
          <div style={{ fontSize: "20px" }}>⌚</div>
          <div style={{ flex: 1 }}>
            <strong style={{ fontSize: "12px", color: G, textTransform: "uppercase", display: "block" }}>Device Synced</strong>
            <span style={{ fontSize: "12px", color: TEXT, display: "block", marginTop: 2, lineHeight: 1.4 }}>{toast.message}</span>
          </div>
          <button 
            onClick={() => setToast(null)} 
            style={{ background: "none", border: "none", color: MUTED, cursor: "pointer", fontSize: "14px", fontWeight: "bold" }}
          >
            ✕
          </button>
        </div>
      )}

      {/* ── Mobile Bottom Navigation Bar ── */}
      <div className="mobile-bottom-nav">
        {[
          { id: "dashboard", icon: "🏠", label: "Dashboard" },
          { id: "planner",   icon: "📅", label: "Planner" },
          { id: "habits",    icon: "✅", label: "Habits" },
          { id: "goals",     icon: "🎯", label: "Goals" },
          { id: "profile",   icon: "👤", label: "Profile" }
        ].map(tab => (
          <button
            key={tab.id}
            className={`mobile-bottom-nav-btn ${activeTab === tab.id ? "active" : ""}`}
            onClick={() => {
              const isLockout = localStorage.getItem(`in_app_lockout_${user.id}`) === "true";
              if (isLockout && isFocusTimerRunning && tab.id !== "focus") {
                triggerToast("🔒 Focus Lockout Active! Complete your timer to unlock dashboard.");
                return;
              }
              setActiveTab(tab.id);
            }}
          >
            <span style={{ fontSize: 20 }}>{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
        
        <button
          className="mobile-bottom-nav-btn"
          onClick={() => setSidebarOpen(true)}
        >
          <span style={{ fontSize: 20 }}>☰</span>
          <span>More</span>
        </button>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <HabitDashboard />
    </ThemeProvider>
  );
}
