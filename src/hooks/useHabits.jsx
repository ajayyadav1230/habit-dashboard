/* eslint-disable react-refresh/only-export-components */
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/set-state-in-effect */
import { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { habitService } from "../services/habitService";
import { useUser } from "../context/UserContext";

const HabitsContext = createContext();

export function HabitsProvider({ children }) {
  const { user } = useAuth();
  const { awardXp, triggerToast } = useUser();
  const [habits, setHabits] = useState([]);
  const [tracking, setTracking] = useState([]);
  const [challenges, setChallenges] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadHabits = async () => {
    if (!user) return;
    try {
      const data = await habitService.getHabits(user.id);
      setHabits(data);
      localStorage.setItem(`habits_fallback_${user.id}`, JSON.stringify(data));
    } catch (err) {
      console.warn("Using offline fallback for habits:", err.message);
      const saved = localStorage.getItem(`habits_fallback_${user.id}`);
      if (saved) setHabits(JSON.parse(saved));
    }
  };

  const loadTracking = async () => {
    if (!user) return;
    try {
      const data = await habitService.getTrackingLogs(user.id);
      setTracking(data);
      localStorage.setItem(`tracking_fallback_${user.id}`, JSON.stringify(data));
    } catch (err) {
      console.warn("Using offline fallback for tracking logs:", err.message);
      const saved = localStorage.getItem(`tracking_fallback_${user.id}`);
      if (saved) setTracking(JSON.parse(saved));
    }
  };

  const loadChallenges = async () => {
    if (!user) return;
    try {
      const data = await habitService.getChallenges(user.id);
      setChallenges(data);
      localStorage.setItem(`challenges_fallback_${user.id}`, JSON.stringify(data));
    } catch (err) {
      console.warn("Using offline fallback for challenges:", err.message);
      const saved = localStorage.getItem(`challenges_fallback_${user.id}`);
      if (saved) setChallenges(JSON.parse(saved));
    }
  };

  const loadAllData = async () => {
    setLoading(true);
    try {
      await Promise.all([loadHabits(), loadTracking(), loadChallenges()]);
    } catch (e) {
      console.error("Error loading habits data:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadAllData();
    } else {
      // Guest mode defaults
      setHabits([]);
      setTracking([]);
      setChallenges([]);
      setLoading(false);
    }
  }, [user]);

  const addHabit = async (habit) => {
    if (!user) {
      // Guest mode local insert
      const newHab = { habit_id: Date.now(), ...habit };
      setHabits(prev => [...prev, newHab]);
      return newHab;
    }

    try {
      const created = await habitService.createHabit(user.id, habit);
      setHabits(prev => [...prev, created]);
      triggerToast("✅ Habit created successfully!");
      return created;
    } catch (err) {
      console.error("Error adding habit:", err);
      triggerToast("❌ Error creating habit.");
    }
  };

  const deleteHabit = async (habitId) => {
    if (!user) {
      setHabits(prev => prev.filter(h => h.habit_id !== habitId));
      return;
    }

    try {
      await habitService.deleteHabit(user.id, habitId);
      setHabits(prev => prev.filter(h => h.habit_id !== habitId));
      triggerToast("🗑️ Habit deleted.");
    } catch (err) {
      console.error("Error deleting habit:", err);
    }
  };

  const toggleTracking = async (habitId, dateStr) => {
    const existing = tracking.find(t => String(t.habit_id) === String(habitId) && t.date === dateStr);
    const completed = existing ? !existing.completed : true;
    
    // XP scoring
    const score = completed ? Math.round(60 + (habitId * 7 + new Date(dateStr).getDate() * 13) % 17 * 2.5) : 0;

    // Optimistic UI update
    const updatedLog = { habit_id: habitId, date: dateStr, completed, score };
    setTracking(prev => {
      const next = prev.filter(t => !(String(t.habit_id) === String(habitId) && t.date === dateStr));
      return [...next, updatedLog];
    });

    if (completed) {
      awardXp(10, "Habit Completed");
    }

    if (!user) return;

    try {
      await habitService.toggleTrackingLog(user.id, habitId, dateStr, completed, score);
    } catch (err) {
      console.error("Error saving tracking log:", err);
      // Rollback on error
      setTracking(prev => prev.filter(t => !(String(t.habit_id) === String(habitId) && t.date === dateStr)));
    }
  };

  const completeHabitForToday = async (habitId) => {
    const todayStr = new Date().toISOString().split("T")[0];
    const existing = tracking.find(t => String(t.habit_id) === String(habitId) && t.date === todayStr);
    if (!existing || !existing.completed) {
      await toggleTracking(habitId, todayStr);
    }
  };

  const startChallenge = async (preset) => {
    if (!user) {
      const newChal = { id: Date.now(), title: preset.title, target_days: preset.target_days, current_day: 0, emoji: preset.emoji };
      setChallenges(prev => [...prev, newChal]);
      return;
    }

    try {
      const created = await habitService.createChallenge(user.id, preset);
      setChallenges(prev => [...prev, created]);
      triggerToast(`🔥 Started challenge: ${preset.title}`);
    } catch (err) {
      console.error("Error starting challenge:", err);
    }
  };

  const deleteChallenge = async (challengeId) => {
    if (!user) {
      setChallenges(prev => prev.filter(c => c.id !== challengeId));
      return;
    }

    try {
      await habitService.deleteChallenge(user.id, challengeId);
      setChallenges(prev => prev.filter(c => c.id !== challengeId));
      triggerToast("Challenge removed.");
    } catch (err) {
      console.error("Error deleting challenge:", err);
    }
  };

  return (
    <HabitsContext.Provider
      value={{
        habits,
        tracking,
        challenges,
        loading,
        loadHabits,
        loadTracking,
        loadChallenges,
        addHabit,
        deleteHabit,
        toggleTracking,
        completeHabitForToday,
        startChallenge,
        deleteChallenge
      }}
    >
      {children}
    </HabitsContext.Provider>
  );
}

export default function useHabits() {
  const context = useContext(HabitsContext);
  if (!context) {
    throw new Error("useHabits must be used within a HabitsProvider");
  }
  return context;
}
