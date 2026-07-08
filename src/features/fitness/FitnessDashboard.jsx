/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect } from "react";
import { useTheme } from "../../context/ThemeContext";
import { useUser } from "../../context/UserContext";
import { useAuth } from "../../context/AuthContext";
import { userService } from "../../services/userService";
import { fitnessService } from "../../services/fitnessService";

// Import GPS Tracker
import GpsRunTracker from "./GpsRunTracker";

// Import modular Fitness OS tabs
import FitnessOverview from "./tabs/dashboard/FitnessOverview";
import WorkoutPlanner from "./tabs/workout/WorkoutPlanner";
import WorkoutLogger from "./tabs/workout/WorkoutLogger";
import StrengthProgress from "./tabs/progress/StrengthProgress";
import WeightTracker from "./tabs/body/WeightTracker";
import Measurements from "./tabs/body/Measurements";
import MealLogger from "./tabs/nutrition/MealLogger";
import RecoveryScore from "./tabs/recovery/RecoveryScore";
import FitnessCoach from "./tabs/ai/FitnessCoach";
import FitnessChallenges from "./tabs/challenges/FitnessChallenges";

export default function FitnessDashboard() {
  const { BORDER, MUTED, G } = useTheme();
  const { awardXp, triggerToast } = useUser();
  const { user } = useAuth();
  const userId = user?.id || "guest";

  const [activeSubTab, setActiveSubTab] = useState("overview"); 
  const [activeWorkout, setActiveWorkout] = useState(null);

  const [showWearablesModal, setShowWearablesModal] = useState(false);
  const [syncingWearables, setSyncingWearables] = useState(false);

  // Core Data States
  const [meals, setMeals] = useState([]);
  const [workouts, setWorkouts] = useState([]);
  const [weightLogs, setWeightLogs] = useState([]);

  // Load local/DB data
  useEffect(() => {
    if (meals.length === 0) {
      const savedMeals = localStorage.getItem("meals_guest");
      if (savedMeals) {
        try { setMeals(JSON.parse(savedMeals)); } catch { /* ignore */ }
      }
    }

    if (user) {
      if (workouts.length === 0) {
        // Load workouts from Supabase
        fitnessService.getWorkouts(user.id)
          .then(data => {
            if (data && data.length > 0) {
              setWorkouts(data);
              localStorage.setItem(`workouts_${user.id}`, JSON.stringify(data));
            }
          })
          .catch(err => {
            console.error("Error loading workouts from Supabase:", err);
            const saved = localStorage.getItem(`workouts_${user.id}`);
            if (saved) {
              try { setWorkouts(JSON.parse(saved)); } catch { /* ignore */ }
            }
          });
      }

      if (weightLogs.length === 0) {
        userService.getWeights(user.id)
          .then(data => {
            if (data && data.length > 0) {
              setWeightLogs(data);
              localStorage.setItem(`weights_${user.id}`, JSON.stringify(data));
            }
          })
          .catch(err => {
            console.error("Error loading weights from Supabase:", err);
            const savedWeights = localStorage.getItem(`weights_${user.id}`);
            if (savedWeights) {
              try { setWeightLogs(JSON.parse(savedWeights)); } catch { /* ignore */ }
            }
          });
      }
    } else {
      if (workouts.length === 0) {
        const savedWorkouts = localStorage.getItem("workouts_guest");
        if (savedWorkouts) {
          try { setWorkouts(JSON.parse(savedWorkouts)); } catch { /* ignore */ }
        }
      }

      if (weightLogs.length === 0) {
        const savedWeights = localStorage.getItem("weights_guest");
        if (savedWeights) {
          try { setWeightLogs(JSON.parse(savedWeights)); } catch { /* ignore */ }
        }
      }
    }
  }, [user, userId]);

  const handleCompleteWorkout = async (workoutPayload) => {
    const nextWorkouts = [workoutPayload, ...workouts];
    setWorkouts(nextWorkouts);

    if (user) {
      try {
        await fitnessService.saveWorkout(user.id, workoutPayload);
        localStorage.setItem(`workouts_${user.id}`, JSON.stringify(nextWorkouts));
      } catch (err) {
        console.error("Failed to sync completed workout to Supabase:", err);
      }
    } else {
      localStorage.setItem("workouts_guest", JSON.stringify(nextWorkouts));
    }

    // Award XP
    const baseXP = 50;
    awardXp(baseXP, `Workout: ${workoutPayload.name}`);
    triggerToast(`🏋️ Workout Completed! +${baseXP} XP`);

    // Reset logger and route back
    setActiveWorkout(null);
    setActiveSubTab("overview");
  };

  const handleLogWeight = (weight, bodyFat) => {
    const log = {
      weight,
      bodyFat,
      date: new Date().toLocaleDateString([], { month: "short", day: "numeric" })
    };

    if (user) {
      userService.logWeight(user.id, log)
        .then(created => {
          setWeightLogs(prev => [created, ...prev]);
          // Sync cache
          const nextWeights = [created, ...weightLogs];
          localStorage.setItem(`weights_${user.id}`, JSON.stringify(nextWeights));
        })
        .catch(err => {
          console.error("Error logging weight to Supabase:", err);
          const nextWeights = [{ id: Date.now(), ...log }, ...weightLogs];
          setWeightLogs(nextWeights);
          localStorage.setItem(`weights_${user.id}`, JSON.stringify(nextWeights));
        });
    } else {
      const nextWeights = [{ id: Date.now(), ...log }, ...weightLogs];
      setWeightLogs(nextWeights);
      localStorage.setItem("weights_guest", JSON.stringify(nextWeights));
    }

    awardXp(10, "Logged Weight");
    triggerToast("⚖️ Weight logged successfully! +10 XP");
  };

  const handleSyncWearables = () => {
    setSyncingWearables(true);
    setTimeout(() => {
      setSyncingWearables(false);
      setShowWearablesModal(false);

      // Trigger actual mock modifications
      // 1. Log water
      const waterVal = parseInt(localStorage.getItem("water_guest") || "0") + 2;
      localStorage.setItem("water_guest", String(waterVal));

      // 2. Log meal
      const mealObj = {
        id: Date.now(),
        name: "Synced: Post-run Protein Shake",
        category: "Snacks",
        calories: 320,
        protein: 30,
        carbs: 15,
        fat: 4,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      };
      const savedMeals = localStorage.getItem("meals_guest");
      let list = [];
      if (savedMeals) {
        try { list = JSON.parse(savedMeals); } catch { /* ignore */ }
      }
      const updatedMeals = [mealObj, ...list];
      localStorage.setItem("meals_guest", JSON.stringify(updatedMeals));
      setMeals(updatedMeals);

      // 3. Log recovery
      const recObj = {
        date: new Date().toLocaleDateString(),
        score: 88
      };
      localStorage.setItem("recovery_logged_today", JSON.stringify(recObj));

      // Save recovery log to Supabase if logged in
      if (user) {
        userService.logRecovery(user.id, recObj).catch(err => {
          console.error("Error syncing recovery to Supabase:", err);
        });
      }

      awardXp(100, "Wearables Sync Reward");
      triggerToast("📲 Google Fit & Apple Health synced successfully! +100 XP awarded.");
    }, 2500);
  };

  // Tab configurations
  const TABS_CONFIG = [
    { id: "overview", label: "📊 Overview" },
    { id: "workout", label: "🏋️ Programs" },
    { id: "progress", label: "📈 Strength" },
    { id: "body", label: "⚖️ Body Journey" },
    { id: "nutrition", label: "🥗 Nutrition" },
    { id: "recovery", label: "❤️ Recovery" },
    { id: "ai", label: "🤖 AI Coach" },
    { id: "run", label: "🏃‍♂️ GPS Tracker" },
    { id: "challenges", label: "🏆 Challenges" }
  ];

  return (
    <div className="fade-in" style={{ display: "flex", flexDirection: "column", gap: 20, paddingBottom: 60 }}>
      {/* Tab Selector Header */}
      {activeSubTab !== "logger" && (
        <div style={{
          display: "flex",
          gap: 6,
          borderBottom: `1px solid ${BORDER}22`,
          paddingBottom: 10,
          overflowX: "auto",
          scrollbarWidth: "none"
        }}>
          {TABS_CONFIG.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id)}
              style={{
                padding: "8px 16px",
                borderRadius: 8,
                background: activeSubTab === tab.id ? `${G}15` : "transparent",
                color: activeSubTab === tab.id ? G : MUTED,
                fontWeight: 700,
                fontSize: 12,
                cursor: "pointer",
                transition: "all 0.15s",
                whiteSpace: "nowrap",
                border: `1px solid ${activeSubTab === tab.id ? G : "transparent"}`
              }}
            >
              {tab.label}
            </button>
          ))}
          <button
            onClick={() => setShowWearablesModal(true)}
            style={{
              marginLeft: "auto",
              padding: "8px 16px",
              borderRadius: 8,
              background: `linear-gradient(135deg, ${G}15, ${G}05)`,
              border: `1px dashed ${G}`,
              color: G,
              fontWeight: 700,
              fontSize: 12,
              cursor: "pointer",
              whiteSpace: "nowrap"
            }}
          >
            📲 Sync Wearables
          </button>
        </div>
      )}

      {/* Main Tab Routing */}
      {activeSubTab === "overview" && (
        <FitnessOverview meals={meals} workouts={workouts} />
      )}

      {activeSubTab === "workout" && (
        <WorkoutPlanner onStartWorkout={(t) => {
          setActiveWorkout(t);
          setActiveSubTab("logger");
        }} />
      )}

      {activeSubTab === "logger" && (
        <WorkoutLogger
          activeWorkout={activeWorkout}
          onCompleteWorkout={handleCompleteWorkout}
          onCancel={() => {
            setActiveWorkout(null);
            setActiveSubTab("workout");
          }}
        />
      )}



      {activeSubTab === "progress" && (
        <StrengthProgress />
      )}

      {activeSubTab === "body" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          {/* Sub tab tabs inside Body tab */}
          <WeightTracker weightLogs={weightLogs} onLogWeight={handleLogWeight} />
          <Measurements />
        </div>
      )}

      {activeSubTab === "nutrition" && (
        <MealLogger />
      )}

      {activeSubTab === "recovery" && (
        <RecoveryScore />
      )}

      {activeSubTab === "ai" && (
        <FitnessCoach />
      )}

      {activeSubTab === "run" && (
        <GpsRunTracker />
      )}

      {activeSubTab === "challenges" && (
        <FitnessChallenges />
      )}

      {showWearablesModal && (
        <div style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0,0,0,0.8)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 1000,
          padding: 16
        }} onClick={() => !syncingWearables && setShowWearablesModal(false)}>
          <div style={{
            background: "#111118",
            border: `1px solid ${BORDER}44`,
            borderRadius: 20,
            padding: 24,
            maxWidth: 420,
            width: "100%",
            boxShadow: "0 20px 40px rgba(0,0,0,0.4)"
          }} onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h2 style={{ fontSize: 18, fontWeight: 900, color: "#fff" }}>📲 Sync Wearable Health Services</h2>
              <button
                onClick={() => !syncingWearables && setShowWearablesModal(false)}
                style={{ background: "none", border: "none", color: MUTED, fontSize: 20, cursor: "pointer" }}
                disabled={syncingWearables}
              >
                ✕
              </button>
            </div>
            
            <p style={{ fontSize: 13, color: MUTED, lineHeight: 1.5, marginBottom: 20 }}>
              Authorize Sync to link your **Apple Health**, **Google Fit**, or **Fitbit** profiles to HabitOS. Today's physical activities, steps, sleep cycles, and active calories will check off automatically.
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 24 }}>
              <div style={{ display: "flex", alignItems: "center", justifyItems: "center", gap: 10, padding: 12, background: "#1a1a24", borderRadius: 10 }}>
                <span style={{ fontSize: 20 }}>🍎</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: "#fff" }}>Apple Health Kit</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", justifyItems: "center", gap: 10, padding: 12, background: "#1a1a24", borderRadius: 10 }}>
                <span style={{ fontSize: 20 }}>🤖</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: "#fff" }}>Google Fit API</span>
              </div>
            </div>

            <button
              onClick={handleSyncWearables}
              disabled={syncingWearables}
              style={{
                width: "100%",
                padding: "12px",
                borderRadius: 12,
                border: "none",
                background: `linear-gradient(135deg, ${G}, ${G}cc)`,
                color: "#000",
                fontWeight: 800,
                fontSize: 14,
                cursor: "pointer",
                transition: "opacity 0.2s"
              }}
            >
              {syncingWearables ? "🔄 Syncing Health Services..." : "Authorize & Sync Now"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
