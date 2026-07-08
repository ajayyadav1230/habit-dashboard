/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect } from "react";
import { useTheme } from "../../../../context/ThemeContext";
import { useUser } from "../../../../context/UserContext";
import { useAuth } from "../../../../context/AuthContext";
import Card from "../../../../components/common/Card";
import Button from "../../../../components/common/Button";
import { EXERCISE_DATABASE } from "../library/exerciseData";

const DEFAULT_WEEKLY_PLAN = {
  Monday: {
    name: "Chest + Triceps",
    duration: 65,
    difficulty: "⭐⭐⭐",
    calories: 450,
    warmup: "Jump Rope – 3 min, Arm Circles – 2 min, Push-ups – 2 × 10, Shoulder Mobility",
    exercises: [
      { name: "Bench Press", targetSets: 4, targetReps: 8, targetWeight: "60kg", rest: "90s" },
      { name: "Incline Dumbbell Press", targetSets: 3, targetReps: 10, targetWeight: "20kg each", rest: "90s" },
      { name: "Chest Fly", targetSets: 3, targetReps: 12, targetWeight: "15kg each", rest: "60s" },
      { name: "Dips", targetSets: 3, targetReps: 12, targetWeight: "Bodyweight", rest: "90s" },
      { name: "Tricep Pushdown", targetSets: 3, targetReps: 12, targetWeight: "25kg", rest: "60s" },
      { name: "Overhead Tricep Extension", targetSets: 3, targetReps: 12, targetWeight: "17.5kg", rest: "60s" }
    ],
    finisher: "Push-ups: 2 sets to failure"
  },
  Tuesday: {
    name: "Back + Biceps",
    duration: 65,
    difficulty: "⭐⭐⭐",
    calories: 480,
    warmup: "5–10 minutes rowing or brisk walking",
    exercises: [
      { name: "Pull-ups / Lat Pulldown", targetSets: 4, targetReps: 10, targetWeight: "Bodyweight / 50kg", rest: "90s" },
      { name: "Barbell Row", targetSets: 4, targetReps: 10, targetWeight: "50kg", rest: "90s" },
      { name: "Seated Cable Row", targetSets: 3, targetReps: 12, targetWeight: "40kg", rest: "60s" },
      { name: "Face Pull", targetSets: 3, targetReps: 15, targetWeight: "15kg", rest: "60s" },
      { name: "Barbell Curl", targetSets: 3, targetReps: 12, targetWeight: "25kg", rest: "60s" },
      { name: "Hammer Curl", targetSets: 3, targetReps: 12, targetWeight: "12.5kg each", rest: "60s" }
    ],
    finisher: "Dead Hang: 2 × 30 sec"
  },
  Wednesday: {
    name: "Legs + Core",
    duration: 70,
    difficulty: "⭐⭐⭐⭐",
    calories: 550,
    warmup: "5 min cycling, Dynamic stretches",
    exercises: [
      { name: "Squats", targetSets: 4, targetReps: 8, targetWeight: "70kg", rest: "120s" },
      { name: "Leg Press", targetSets: 3, targetReps: 12, targetWeight: "120kg", rest: "90s" },
      { name: "Romanian Deadlift", targetSets: 3, targetReps: 10, targetWeight: "60kg", rest: "90s" },
      { name: "Walking Lunges", targetSets: 3, targetReps: 12, targetWeight: "16kg each", rest: "90s" },
      { name: "Calf Raises", targetSets: 4, targetReps: 15, targetWeight: "40kg", rest: "60s" }
    ],
    finisher: "Core: Plank 3x60s, Hanging Leg Raises 3x12, Russian Twist 3x20"
  },
  Thursday: {
    name: "Shoulders + Abs",
    duration: 65,
    difficulty: "⭐⭐⭐",
    calories: 420,
    warmup: "Arm swings, light dumbbell OHP warmups",
    exercises: [
      { name: "Overhead Press", targetSets: 4, targetReps: 10, targetWeight: "35kg", rest: "90s" },
      { name: "Lateral Raise", targetSets: 3, targetReps: 15, targetWeight: "7.5kg each", rest: "60s" },
      { name: "Front Raise", targetSets: 3, targetReps: 12, targetWeight: "10kg each", rest: "60s" },
      { name: "Rear Delt Fly", targetSets: 3, targetReps: 15, targetWeight: "7.5kg each", rest: "60s" },
      { name: "Shrugs", targetSets: 4, targetReps: 12, targetWeight: "20kg each", rest: "60s" }
    ],
    finisher: "Abs: Bicycle Crunch 3x20, Reverse Crunch 3x15, Mountain Climbers 3x30s"
  },
  Friday: {
    name: "Full Body Strength + Cardio",
    duration: 75,
    difficulty: "⭐⭐⭐⭐",
    calories: 600,
    warmup: "Light rowing 5 mins, shoulder/hip mobilization stretches",
    exercises: [
      { name: "Deadlift", targetSets: 4, targetReps: 6, targetWeight: "80kg", rest: "120s" },
      { name: "Push Press", targetSets: 3, targetReps: 10, targetWeight: "40kg", rest: "90s" },
      { name: "Pull-ups", targetSets: 3, targetReps: 10, targetWeight: "Bodyweight", rest: "90s" },
      { name: "Goblet Squat", targetSets: 3, targetReps: 12, targetWeight: "24kg", rest: "90s" },
      { name: "Dumbbell Bench Press", targetSets: 3, targetReps: 12, targetWeight: "22.5kg each", rest: "90s" }
    ],
    finisher: "Cardio: 15-20 min Running, Cycling, or Rowing"
  },
  Saturday: {
    name: "Arms + Mobility + Core",
    duration: 50,
    difficulty: "⭐⭐",
    calories: 350,
    warmup: "Arm circles, wrist rolls, light bodyweight push-ups",
    exercises: [
      { name: "EZ Bar Curl", targetSets: 3, targetReps: 12, targetWeight: "20kg", rest: "60s" },
      { name: "Concentration Curl", targetSets: 3, targetReps: 12, targetWeight: "10kg", rest: "60s" },
      { name: "Skull Crushers", targetSets: 3, targetReps: 12, targetWeight: "17.5kg", rest: "60s" },
      { name: "Rope Pushdown", targetSets: 3, targetReps: 15, targetWeight: "20kg", rest: "60s" }
    ],
    finisher: "Core/Mobility: Side Plank 3x30s, Flutter Kicks 3x20, Full body stretching 15 mins"
  },
  Sunday: {
    name: "Rest & Recovery",
    duration: 25,
    difficulty: "⭐",
    calories: 120,
    warmup: "Deep breathing, full recovery stretches",
    exercises: [
      { name: "Foam Rolling", targetSets: 1, targetReps: 1, targetWeight: "Bodyweight", rest: "0s" },
      { name: "Light Walking", targetSets: 1, targetReps: 1, targetWeight: "Leisurely", rest: "0s" }
    ],
    finisher: "Deep stretching, hydration tracker target: 3.0L, sleep 7-9 hours"
  }
};

const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function WorkoutPlanner({ onStartWorkout }) {
  const { SURFACE, SURFACE2, BORDER, TEXT, MUTED, G, G2 } = useTheme();
  const { user } = useAuth();
  const { awardXp, triggerToast, updateUserSettings } = useUser();

  const getTodayWeekday = () => {
    const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    return weekdays[new Date().getDay()];
  };

  const userId = user?.id || "guest";
  const [weeklyPlan, setWeeklyPlan] = useState(DEFAULT_WEEKLY_PLAN);
  const [activeDay, setActiveDay] = useState(() => getTodayWeekday());

  // Exercise Picker States
  const [showExercisePicker, setShowExercisePicker] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMuscle, setSelectedMuscle] = useState("All");
  const [selectedLocation, setSelectedLocation] = useState("All");

  const MUSCLES = ["All", "Chest", "Back", "Legs", "Shoulders", "Arms", "Core", "Cardio"];

  const filteredExercises = EXERCISE_DATABASE.filter(ex => {
    const matchesMuscle = selectedMuscle === "All" || ex.muscle === selectedMuscle;
    const matchesLocation = selectedLocation === "All" || ex.location.includes(selectedLocation);
    const matchesSearch = ex.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          ex.equipment.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          ex.muscle.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesMuscle && matchesLocation && matchesSearch;
  });

  // Load plan on mount
  useEffect(() => {
    const saved = localStorage.getItem(`weekly_workout_plan_${userId}`);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === "object" && parsed.Monday && Array.isArray(parsed.Monday.exercises)) {
          setWeeklyPlan(parsed);
        } else {
          // If legacy format, reset it to default
          setWeeklyPlan(DEFAULT_WEEKLY_PLAN);
          localStorage.setItem(`weekly_workout_plan_${userId}`, JSON.stringify(DEFAULT_WEEKLY_PLAN));
        }
      } catch (err) {
        console.error("Error parsing saved workout plan:", err);
        setWeeklyPlan(DEFAULT_WEEKLY_PLAN);
      }
    } else {
      setWeeklyPlan(DEFAULT_WEEKLY_PLAN);
    }
  }, [userId]);

  // Handle updates to specific fields of the active day
  const handleActiveDayChange = (field, value) => {
    const dayData = weeklyPlan[activeDay] || DEFAULT_WEEKLY_PLAN[activeDay] || DEFAULT_WEEKLY_PLAN.Monday;
    const updated = {
      ...weeklyPlan,
      [activeDay]: {
        ...dayData,
        [field]: value
      }
    };
    setWeeklyPlan(updated);
  };

  // Handle exercise changes
  const handleExerciseChange = (idx, field, value) => {
    const dayData = weeklyPlan[activeDay] || DEFAULT_WEEKLY_PLAN[activeDay] || DEFAULT_WEEKLY_PLAN.Monday;
    const exs = dayData.exercises ? [...dayData.exercises] : [];
    if (exs[idx]) {
      exs[idx] = { ...exs[idx], [field]: value };
    }
    handleActiveDayChange("exercises", exs);
  };

  // Add a new exercise row
  const handleAddExercise = () => {
    setShowExercisePicker(true);
  };

  const handleSelectExercise = (ex) => {
    const dayData = weeklyPlan[activeDay] || DEFAULT_WEEKLY_PLAN[activeDay] || DEFAULT_WEEKLY_PLAN.Monday;
    const exs = dayData.exercises ? [...dayData.exercises] : [];
    exs.push({
      name: ex.name,
      targetSets: 3,
      targetReps: "10",
      targetWeight: ex.equipment.toLowerCase().includes("bodyweight") ? "Bodyweight" : "20kg",
      rest: "60s"
    });
    handleActiveDayChange("exercises", exs);
    setShowExercisePicker(false);
  };

  // Delete an exercise row
  const handleDeleteExercise = (idx) => {
    const dayData = weeklyPlan[activeDay] || DEFAULT_WEEKLY_PLAN[activeDay] || DEFAULT_WEEKLY_PLAN.Monday;
    const exs = dayData.exercises ? dayData.exercises.filter((_, i) => i !== idx) : [];
    handleActiveDayChange("exercises", exs);
  };

  // Save the entire plan to cloud/cache
  const handleSavePlan = async () => {
    localStorage.setItem(`weekly_workout_plan_${userId}`, JSON.stringify(weeklyPlan));
    if (user) {
      try {
        await updateUserSettings({ weekly_workout_plan: weeklyPlan });
        triggerToast("💾 Weekly Training Program synced with Supabase!");
      } catch (err) {
        console.error("Error saving training program:", err);
        triggerToast("💾 Program saved locally!");
      }
    } else {
      triggerToast("💾 Saved weekly workout program locally!");
    }
  };

  // Log completion from planner page directly
  const handleQuickLog = () => {
    const isRest = activeDay === "Sunday";
    const amount = isRest ? 50 : 100;
    const label = isRest ? "Recovery Day Completed" : `${activeDay} Workout Completed`;
    awardXp(amount, label);
    triggerToast(`🎉 Completed ${weeklyPlan[activeDay].name}! +${amount} XP awarded.`);
  };

  const currentDayData = weeklyPlan[activeDay] || DEFAULT_WEEKLY_PLAN.Monday;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      
      {/* HEADER SECTION */}
      <div>
        <h2 style={{ fontSize: 24, fontWeight: 900, color: TEXT }}>💪 HabitOS Weekly Workout Planner</h2>
        <p style={{ color: MUTED, fontSize: 13, marginTop: 4 }}>
          A fully customizable 6-day split with 1 active recovery day. Modify everything in-place to fit your training targets.
        </p>
      </div>

      {/* WEEKLY DAY SELECTOR BAR */}
      <div style={{
        display: "flex",
        gap: 8,
        overflowX: "auto",
        paddingBottom: 8,
        scrollbarWidth: "none"
      }}>
        {WEEKDAYS.map(day => {
          const isActive = activeDay === day;
          const dayName = weeklyPlan[day]?.name || "Rest";
          return (
            <button
              key={day}
              onClick={() => setActiveDay(day)}
              style={{
                flex: "1 0 auto",
                padding: "10px 18px",
                borderRadius: 14,
                border: `1px solid ${isActive ? G : BORDER}88`,
                background: isActive ? `${G}15` : SURFACE,
                color: isActive ? G : TEXT,
                cursor: "pointer",
                transition: "all 0.2s",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 4
              }}
            >
              <span style={{ fontSize: 11, fontWeight: isActive ? 800 : 500, opacity: isActive ? 1 : 0.7 }}>
                {day.slice(0, 3).toUpperCase()}
              </span>
              <strong style={{ fontSize: 13, color: isActive ? G : MUTED }}>
                {dayName.split(" ")[0]}
              </strong>
            </button>
          );
        })}
      </div>

      {/* ACTIVE DAY EDITABLE BOARD */}
      <div className="premium-glow-card" style={{
        padding: "24px",
        display: "flex",
        flexDirection: "column",
        gap: 20
      }}>
        
        {/* Workout Metadata Row */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
          gap: 16,
          background: SURFACE2,
          padding: "16px 20px",
          borderRadius: 16,
          border: `1px solid ${BORDER}88`
        }}>
          <div>
            <label style={{ fontSize: 11, color: MUTED, display: "block", marginBottom: 6 }}>🏋️ Workout Name</label>
            <input
              type="text"
              value={currentDayData.name}
              onChange={(e) => handleActiveDayChange("name", e.target.value)}
              style={{
                width: "100%",
                background: "transparent",
                border: "none",
                borderBottom: `1px solid ${BORDER}`,
                color: TEXT,
                fontSize: 14,
                fontWeight: 800,
                padding: "4px 0",
                outline: "none"
              }}
            />
          </div>

          <div>
            <label style={{ fontSize: 11, color: MUTED, display: "block", marginBottom: 6 }}>⏱️ Duration (min)</label>
            <input
              type="number"
              value={currentDayData.duration}
              onChange={(e) => handleActiveDayChange("duration", parseInt(e.target.value) || 0)}
              style={{
                width: "100%",
                background: "transparent",
                border: "none",
                borderBottom: `1px solid ${BORDER}`,
                color: TEXT,
                fontSize: 14,
                fontWeight: 700,
                padding: "4px 0",
                outline: "none"
              }}
            />
          </div>

          <div>
            <label style={{ fontSize: 11, color: MUTED, display: "block", marginBottom: 6 }}>🔥 Est. Calories</label>
            <input
              type="number"
              value={currentDayData.calories || 0}
              onChange={(e) => handleActiveDayChange("calories", parseInt(e.target.value) || 0)}
              style={{
                width: "100%",
                background: "transparent",
                border: "none",
                borderBottom: `1px solid ${BORDER}`,
                color: TEXT,
                fontSize: 14,
                fontWeight: 700,
                padding: "4px 0",
                outline: "none"
              }}
            />
          </div>

          <div>
            <label style={{ fontSize: 11, color: MUTED, display: "block", marginBottom: 6 }}>📈 Difficulty</label>
            <select
              value={currentDayData.difficulty}
              onChange={(e) => handleActiveDayChange("difficulty", e.target.value)}
              style={{
                width: "100%",
                background: "transparent",
                border: "none",
                borderBottom: `1px solid ${BORDER}`,
                color: TEXT,
                fontSize: 13,
                fontWeight: 700,
                padding: "4px 0",
                outline: "none",
                cursor: "pointer"
              }}
            >
              <option value="⭐">⭐ (Easy)</option>
              <option value="⭐⭐">⭐⭐ (Light)</option>
              <option value="⭐⭐⭐">⭐⭐⭐ (Medium)</option>
              <option value="⭐⭐⭐⭐">⭐⭐⭐⭐ (Hard)</option>
              <option value="⭐⭐⭐⭐⭐">⭐⭐⭐⭐⭐ (Extreme)</option>
            </select>
          </div>
        </div>

        {/* Warm-up Section */}
        <div>
          <h4 style={{ fontSize: 13, fontWeight: 800, color: TEXT, marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
            <span>🧘</span> Warm-up Protocol
          </h4>
          <textarea
            value={currentDayData.warmup}
            onChange={(e) => handleActiveDayChange("warmup", e.target.value)}
            style={{
              width: "100%",
              height: "45px",
              background: SURFACE2,
              border: `1px solid ${BORDER}55`,
              borderRadius: 12,
              padding: "10px 14px",
              color: TEXT,
              fontSize: 12,
              resize: "none",
              outline: "none",
              lineHeight: 1.4
            }}
            placeholder="Specify light cardio / dynamic stretches here..."
          />
        </div>

        {/* Exercises List Block */}
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <h4 style={{ fontSize: 14, fontWeight: 800, color: TEXT, display: "flex", alignItems: "center", gap: 6 }}>
              <span>🏋️</span> Main Exercises List
            </h4>
            <Button
              onClick={handleAddExercise}
              variant="outline"
              style={{ padding: "6px 12px", fontSize: 11 }}
            >
              ➕ Add Exercise
            </Button>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {currentDayData.exercises.map((ex, idx) => (
              <div
                key={idx}
                style={{
                  display: "grid",
                  gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr 40px",
                  gap: 10,
                  alignItems: "center",
                  background: SURFACE2,
                  padding: "10px 14px",
                  borderRadius: 12,
                  border: `1px solid ${BORDER}33`
                }}
                className="exercise-row"
              >
                <style dangerouslySetInnerHTML={{ __html: `
                  @media (max-width: 600px) {
                    .exercise-row {
                      grid-template-columns: 1fr 1fr !important;
                    }
                  }
                `}} />
                
                {/* Name */}
                <input
                  type="text"
                  value={ex.name}
                  onChange={(e) => handleExerciseChange(idx, "name", e.target.value)}
                  placeholder="Exercise Name"
                  style={{ background: SURFACE, border: `1px solid ${BORDER}55`, padding: "8px 10px", borderRadius: 8, color: TEXT, fontSize: 12 }}
                />

                {/* Sets */}
                <input
                  type="number"
                  value={ex.targetSets}
                  onChange={(e) => handleExerciseChange(idx, "targetSets", parseInt(e.target.value) || 0)}
                  placeholder="Sets"
                  style={{ background: SURFACE, border: `1px solid ${BORDER}55`, padding: "8px 10px", borderRadius: 8, color: TEXT, fontSize: 12 }}
                />

                {/* Reps */}
                <input
                  type="text"
                  value={ex.targetReps}
                  onChange={(e) => handleExerciseChange(idx, "targetReps", e.target.value)}
                  placeholder="Reps"
                  style={{ background: SURFACE, border: `1px solid ${BORDER}55`, padding: "8px 10px", borderRadius: 8, color: TEXT, fontSize: 12 }}
                />

                {/* Weight */}
                <input
                  type="text"
                  value={ex.targetWeight}
                  onChange={(e) => handleExerciseChange(idx, "targetWeight", e.target.value)}
                  placeholder="Weight"
                  style={{ background: SURFACE, border: `1px solid ${BORDER}55`, padding: "8px 10px", borderRadius: 8, color: TEXT, fontSize: 12 }}
                />

                {/* Rest */}
                <input
                  type="text"
                  value={ex.rest}
                  onChange={(e) => handleExerciseChange(idx, "rest", e.target.value)}
                  placeholder="Rest"
                  style={{ background: SURFACE, border: `1px solid ${BORDER}55`, padding: "8px 10px", borderRadius: 8, color: TEXT, fontSize: 12 }}
                />

                {/* Remove */}
                <button
                  onClick={() => handleDeleteExercise(idx)}
                  style={{
                    background: "none",
                    border: "none",
                    color: "#ef4444",
                    fontSize: 16,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center"
                  }}
                  title="Remove exercise"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Finisher Section */}
        <div>
          <h4 style={{ fontSize: 13, fontWeight: 800, color: TEXT, marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
            <span><span>🏁</span></span> Finisher / Core Protocol
          </h4>
          <textarea
            value={currentDayData.finisher}
            onChange={(e) => handleActiveDayChange("finisher", e.target.value)}
            style={{
              width: "100%",
              height: "45px",
              background: SURFACE2,
              border: `1px solid ${BORDER}55`,
              borderRadius: 12,
              padding: "10px 14px",
              color: TEXT,
              fontSize: 12,
              resize: "none",
              outline: "none",
              lineHeight: 1.4
            }}
            placeholder="e.g. Abs circuit, core planks, or static stretches..."
          />
        </div>

        {/* Action Buttons Toolbar */}
        <div style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 12,
          borderTop: `1px solid ${BORDER}44`,
          paddingTop: 20,
          marginTop: 10
        }}>
          <Button
            onClick={handleSavePlan}
            style={{
              padding: "12px 24px",
              background: `linear-gradient(135deg, ${G}, ${G2})`,
              color: "#000",
              fontWeight: 800
            }}
          >
            💾 Save Program Changes
          </Button>

          <Button
            onClick={() => onStartWorkout(currentDayData)}
            variant="outline"
            style={{ padding: "12px 24px" }}
          >
            🏋️ Start Logging Workout
          </Button>

          <Button
            onClick={handleQuickLog}
            style={{
              padding: "12px 24px",
              marginLeft: "auto",
              background: "rgba(255, 209, 102, 0.15)",
              color: "#ffd166",
              border: "1px solid #ffd166"
            }}
          >
            ✅ Quick Mark Complete
          </Button>
        </div>
      </div>

      {/* RULES AND GAMIFICATION CARD */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 20
      }} className="rules-grid">
        <style dangerouslySetInnerHTML={{ __html: `
          @media (max-width: 750px) {
            .rules-grid {
              grid-template-columns: 1fr !important;
            }
          }
        `}} />

        {/* Progression Rules */}
        <Card style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <h3 style={{ fontSize: 16, fontWeight: 800, color: TEXT, display: "flex", alignItems: "center", gap: 8 }}>
            <span>📈</span> Progression Guidelines
          </h3>
          <ul style={{ paddingLeft: 20, fontSize: 12, color: MUTED, display: "flex", flexDirection: "column", gap: 8, lineHeight: 1.5 }}>
            <li>💪 Increase compound weights by <strong>2.5–5%</strong> when all sets are successfully completed.</li>
            <li>⏸️ Rest <strong>60–90 seconds</strong> between isolation sets; <strong>2–3 minutes</strong> for heavy compound lifts.</li>
            <li>🧘 Deload every <strong>6–8 weeks</strong> by reducing volume or intensity to recover muscle fibers.</li>
            <li>😴 Aim for <strong>7–9 hours of sleep</strong> to optimize central nervous system recovery.</li>
          </ul>
        </Card>

        {/* Gamification Rules */}
        <Card style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <h3 style={{ fontSize: 16, fontWeight: 800, color: TEXT, display: "flex", alignItems: "center", gap: 8 }}>
            <span>🏆</span> Gamified XP Rewards
          </h3>
          <ul style={{ paddingLeft: 20, fontSize: 12, color: MUTED, display: "flex", flexDirection: "column", gap: 8, lineHeight: 1.5 }}>
            <li>✅ Complete scheduled workout: <strong style={{ color: G }}>+100 XP</strong></li>
            <li>🔥 7-Day workout training streak: <strong style={{ color: G }}>+500 XP</strong></li>
            <li>🏋️ Set a new personal record: <strong style={{ color: G }}>+250 XP</strong></li>
            <li>🧘 Complete Sunday recovery stretch: <strong style={{ color: G }}>+50 XP</strong></li>
            <li>🏅 Achieve weekly workout goal: <strong style={{ color: G }}>+1000 XP</strong></li>
          </ul>
        </Card>
      </div>

      {/* EXERCISE SELECTOR MODAL */}
      {showExercisePicker && (
        <div style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0,0,0,0.8)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 1000,
          padding: 16
        }} onClick={() => setShowExercisePicker(false)}>
          <div style={{
            background: SURFACE,
            border: `1px solid ${BORDER}`,
            borderRadius: 24,
            padding: 24,
            maxWidth: 550,
            width: "100%",
            maxHeight: "85vh",
            display: "flex",
            flexDirection: "column",
            gap: 16,
            boxShadow: "0 20px 40px rgba(0,0,0,0.4)"
          }} onClick={e => e.stopPropagation()}>
            
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h2 style={{ fontSize: 18, fontWeight: 900, color: TEXT }}>📚 Add Exercise from Library</h2>
              <button 
                onClick={() => setShowExercisePicker(false)} 
                style={{ background: "none", border: "none", color: MUTED, fontSize: 20, cursor: "pointer" }}
              >
                ✕
              </button>
            </div>

            {/* Search Input */}
            <input
              type="text"
              placeholder="🔍 Search exercises or equipment..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: "100%",
                padding: "10px 14px",
                borderRadius: 10,
                border: `1px solid ${BORDER}`,
                background: SURFACE2,
                color: TEXT,
                fontSize: 13,
                outline: "none"
              }}
            />

            {/* Muscle Group Filters */}
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", overflowY: "auto", maxHeight: "80px" }}>
              {MUSCLES.map(m => (
                <button
                  key={m}
                  onClick={() => setSelectedMuscle(m)}
                  style={{
                    padding: "4px 10px",
                    borderRadius: 6,
                    border: "none",
                    background: selectedMuscle === m ? `${G}15` : "transparent",
                    color: selectedMuscle === m ? G : MUTED,
                    fontWeight: 700,
                    fontSize: 11,
                    cursor: "pointer"
                  }}
                >
                  {m}
                </button>
              ))}
            </div>

            {/* Location Filter */}
            <div style={{ display: "flex", gap: 8 }}>
              {["All", "Gym", "Home"].map(loc => (
                <button
                  key={loc}
                  onClick={() => setSelectedLocation(loc)}
                  style={{
                    flex: 1,
                    padding: "6px 12px",
                    borderRadius: 8,
                    border: `1px solid ${selectedLocation === loc ? G : BORDER}88`,
                    background: selectedLocation === loc ? `${G}08` : "transparent",
                    color: selectedLocation === loc ? G : MUTED,
                    fontWeight: 700,
                    fontSize: 11,
                    cursor: "pointer"
                  }}
                >
                  {loc === "All" ? "🏡 Any Setup" : loc === "Gym" ? "🏋️ Gym Only" : "🏡 Home Setup"}
                </button>
              ))}
            </div>

            {/* Exercises Selection List */}
            <div style={{
              flex: 1,
              overflowY: "auto",
              display: "flex",
              flexDirection: "column",
              gap: 8,
              paddingRight: 4
            }}>
              {filteredExercises.length === 0 ? (
                <div style={{ padding: "20px 0", textAlign: "center", color: MUTED, fontSize: 13 }}>
                  No matching exercises found.
                </div>
              ) : (
                filteredExercises.map(ex => (
                  <div
                    key={ex.name}
                    onClick={() => handleSelectExercise(ex)}
                    style={{
                      padding: "12px 16px",
                      background: SURFACE2,
                      border: `1px solid ${BORDER}33`,
                      borderRadius: 12,
                      cursor: "pointer",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      transition: "all 0.15s ease"
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.border = `1px solid ${G}88`;
                      e.currentTarget.style.background = `${G}05`;
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.border = `1px solid ${BORDER}33`;
                      e.currentTarget.style.background = SURFACE2;
                    }}
                  >
                    <div>
                      <strong style={{ fontSize: 13, color: TEXT, display: "block" }}>{ex.name}</strong>
                      <span style={{ fontSize: 10, color: MUTED }}>
                        💪 {ex.muscle} · ⚙️ {ex.equipment}
                      </span>
                    </div>
                    <span style={{ fontSize: 10, padding: "4px 8px", borderRadius: 6, background: `${G}15`, color: G, fontWeight: 700 }}>
                      Select
                    </span>
                  </div>
                ))
              )}
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
