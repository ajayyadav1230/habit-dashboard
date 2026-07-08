/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect } from "react";
import { useTheme } from "../../../../context/ThemeContext";
import { useAuth } from "../../../../context/AuthContext";

const GOALS = ["Lose Fat", "Build Muscle", "Strength", "Endurance", "Athlete"];

const DEFAULT_WEEKLY_PLAN = {
  Monday: { name: "Chest + Triceps", duration: 65, difficulty: "⭐⭐⭐", exercises: [{ name: "Bench Press" }, { name: "Incline Dumbbell Press" }] },
  Tuesday: { name: "Back + Biceps", duration: 65, difficulty: "⭐⭐⭐", exercises: [{ name: "Pull-ups / Lat Pulldown" }, { name: "Barbell Row" }] },
  Wednesday: { name: "Legs + Core", duration: 70, difficulty: "⭐⭐⭐⭐", exercises: [{ name: "Squats" }, { name: "Leg Press" }] },
  Thursday: { name: "Shoulders + Abs", duration: 65, difficulty: "⭐⭐⭐", exercises: [{ name: "Overhead Press" }, { name: "Lateral Raise" }] },
  Friday: { name: "Full Body Strength + Cardio", duration: 75, difficulty: "⭐⭐⭐⭐", exercises: [{ name: "Deadlift" }, { name: "Push Press" }] },
  Saturday: { name: "Arms + Mobility + Core", duration: 50, difficulty: "⭐⭐", exercises: [{ name: "EZ Bar Curl" }, { name: "Skull Crushers" }] },
  Sunday: { name: "Rest & Recovery", duration: 25, difficulty: "⭐", exercises: [{ name: "Foam Rolling" }, { name: "Light Walking" }] }
};

export default function FitnessOverview({ meals = [], workouts = [] }) {
  const { SURFACE2, BORDER, TEXT, MUTED, G, G2 } = useTheme();
  const { user } = useAuth();
  const userId = user?.id || "guest";

  const [goal, setGoal] = useState("Build Muscle");
  const streak = 12;
  const [recoveryScore, setRecoveryScore] = useState(82);
  const [weeklyPlan, setWeeklyPlan] = useState(null);

  useEffect(() => {
    const savedRecovery = localStorage.getItem("recovery_logged_today");
    if (savedRecovery) {
      try {
        setRecoveryScore(JSON.parse(savedRecovery).score);
      } catch {
        // ignore
      }
    }

    const savedPlan = localStorage.getItem(`weekly_workout_plan_${userId}`);
    if (savedPlan) {
      try {
        setWeeklyPlan(JSON.parse(savedPlan));
      } catch {
        // ignore
      }
    }
  }, [userId]);

  const totalCaloriesToday = meals.reduce((acc, m) => acc + m.calories, 0);

  // Calculate weekly volume
  const totalVolume = workouts.reduce((acc, w) => {
    if (w.exercises) {
      w.exercises.forEach(ex => {
        if (ex.sets) {
          ex.sets.forEach(s => {
            acc += Number(s.weight || 0) * Number(s.reps || 0);
          });
        }
      });
    }
    return acc;
  }, 0);

  // Dynamic recommendations based on current weekday scheduled workout
  const getRecommendation = () => {
    const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const todayName = weekdays[new Date().getDay()];
    
    const plan = weeklyPlan || DEFAULT_WEEKLY_PLAN;
    const todayWorkout = plan[todayName] || DEFAULT_WEEKLY_PLAN[todayName];
    
    const exerciseNames = todayWorkout.exercises?.map(e => e.name).slice(0, 3).join(", ") || "Foam Rolling, Light Stretching";

    if (todayWorkout.name.toLowerCase().includes("rest") || todayWorkout.name.toLowerCase().includes("recovery")) {
      return {
        type: "Rest & Recovery Day",
        target: todayWorkout.name,
        difficulty: todayWorkout.difficulty || "⭐",
        duration: `${todayWorkout.duration} mins`,
        exercises: exerciseNames,
        reason: "Scheduled rest day. Keep strain low, stretch, and focus on hydration."
      };
    }

    if (recoveryScore > 80) {
      const keyLift = todayWorkout.exercises?.[0]?.name || "Main Lift";
      return {
        type: "High Strain Workout Recommended",
        target: `${todayWorkout.name} / ${keyLift} +5kg`,
        difficulty: "⭐⭐⭐⭐⭐",
        duration: `${todayWorkout.duration + 10} mins`,
        exercises: exerciseNames,
        reason: `Your recovery is excellent (${recoveryScore}%). Your body is primed to handle heavy loads, so progressive overload (+5kg) is recommended for ${keyLift}.`
      };
    } else if (recoveryScore > 50) {
      return {
        type: "Moderate Load Workout Recommended",
        target: todayWorkout.name,
        difficulty: todayWorkout.difficulty || "⭐⭐⭐",
        duration: `${todayWorkout.duration} mins`,
        exercises: exerciseNames,
        reason: `Recovery readiness is steady (${recoveryScore}%). Good day to perform your scheduled ${todayWorkout.name} workout at normal volume.`
      };
    } else {
      return {
        type: "Active Recovery / Rest Recommended",
        target: "Mobility Drills & Hydration",
        difficulty: "⭐",
        duration: "25 mins",
        exercises: "Foam Rolling, Hip Openers",
        reason: `Recovery is critical (${recoveryScore}%). Your scheduled ${todayWorkout.name} should be deferred or toned down to active recovery to prevent fatigue.`
      };
    }
  };

  const rec = getRecommendation();

  // Score Calculations
  const trainingScore = workouts.length > 0 ? 25 : 10;
  const nutritionScore = totalCaloriesToday > 0 ? 22 : 12;
  const sleepScore = Math.round((recoveryScore / 100) * 20);
  const consistencyScore = streak > 10 ? 20 : 14;
  const fitnessScore = trainingScore + nutritionScore + sleepScore + consistencyScore;

  // Recovery Circle Parameters
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (recoveryScore / 100) * circumference;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      
      {/* 1. HERO SECTION: MOTIVATIONAL RADIAL CARD */}
      <div 
        className="premium-glow-card" 
        style={{
          borderRadius: 24,
          padding: "32px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 24,
          background: `linear-gradient(135deg, rgba(26, 31, 75, 0.4) 0%, rgba(90, 30, 123, 0.3) 100%)`,
          position: "relative",
          overflow: "hidden"
        }}
      >
        <div style={{ zIndex: 2, display: "flex", flexDirection: "column", gap: 12 }}>
          <span style={{ fontSize: 12, fontWeight: 800, textTransform: "uppercase", color: G2, letterSpacing: "0.1em" }}>
            FitOS Active Suggestions
          </span>
          <h1 style={{ fontSize: 32, fontWeight: 900, color: TEXT, lineHeight: 1.1 }}>
            Good Morning,<br />Ajay 👋
          </h1>
          <p style={{ color: MUTED, fontSize: 14, maxWidth: "340px", lineHeight: 1.5 }}>
            Today's recovery is <strong style={{ color: G2 }}>Excellent ({recoveryScore}%)</strong>. Your nervous system is fully primed for high loads.
          </p>

          {/* Goal Selector Pills */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
            {GOALS.map(g => {
              const isSel = goal === g;
              return (
                <button
                  key={g}
                  onClick={() => setGoal(g)}
                  style={{
                    padding: "6px 12px",
                    borderRadius: 20,
                    border: `1px solid ${isSel ? G2 : BORDER}`,
                    background: isSel ? `${G2}15` : "transparent",
                    color: isSel ? G2 : MUTED,
                    fontSize: 11,
                    fontWeight: 700,
                    cursor: "pointer",
                    transition: "all 0.2s"
                  }}
                >
                  {isSel ? "● " : "○ "}{g}
                </button>
              );
            })}
          </div>
        </div>

        {/* Circular Animated Recovery Ring */}
        <div style={{ zIndex: 2, display: "flex", alignItems: "center", gap: 20, background: "rgba(0,0,0,0.2)", padding: "16px 24px", borderRadius: 20, border: `1px solid ${BORDER}` }}>
          <div style={{ position: "relative", width: 80, height: 80 }}>
            <svg style={{ transform: "rotate(-90deg)", width: "100%", height: "100%" }}>
              <circle
                cx="40"
                cy="40"
                r={radius}
                fill="transparent"
                stroke={BORDER}
                strokeWidth="6"
              />
              <circle
                cx="40"
                cy="40"
                r={radius}
                fill="transparent"
                stroke={G2}
                strokeWidth="6"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                style={{ transition: "stroke-dashoffset 0.8s ease-in-out" }}
              />
            </svg>
            <div style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 16,
              fontWeight: 800,
              color: TEXT
            }} className="digit-mono">
              {recoveryScore}%
            </div>
          </div>
          <div style={{ textAlign: "left" }}>
            <div style={{ fontSize: 10, color: MUTED, textTransform: "uppercase", fontWeight: 700 }}>WHOOP Recovery</div>
            <strong style={{ fontSize: 16, color: TEXT }}>Excellent</strong>
            <span style={{ fontSize: 11, color: G2, display: "block", marginTop: 2 }}>Ready to Strain</span>
          </div>
        </div>
      </div>

      {/* 2. BENTO GRID LAYOUT */}
      <div 
        style={{
          display: "grid",
          gridTemplateColumns: "1.2fr 1fr",
          gap: 20
        }} 
        className="bento-grid"
      >
        <style dangerouslySetInnerHTML={{ __html: `
          @media (max-width: 850px) {
            .bento-grid {
              grid-template-columns: 1fr !important;
            }
          }
        `}} />

        {/* LEFT BLOCK: RECOMMENDATION CARD & STATISTICS */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          
          {/* Recommendation Card */}
          <div 
            className="premium-glow-card"
            style={{
              borderRadius: 20,
              padding: "24px",
              display: "flex",
              flexDirection: "column",
              gap: 16,
              position: "relative"
            }}
          >
            <span style={{ fontSize: 11, fontWeight: 800, color: G2, textTransform: "uppercase", letterSpacing: "0.1em" }}>
              🔥 Today's Suggestion
            </span>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <h3 style={{ fontSize: 20, fontWeight: 900, color: TEXT }}>{rec.target}</h3>
              <span style={{ fontSize: 13, color: "#ffd166" }}>{rec.difficulty}</span>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, background: SURFACE2, padding: 12, borderRadius: 12, border: `1px solid ${BORDER}` }}>
              <div>
                <span style={{ fontSize: 10, color: MUTED, display: "block", textTransform: "uppercase" }}>Est. Time</span>
                <strong style={{ fontSize: 12, color: TEXT }}>{rec.duration}</strong>
              </div>
              <div>
                <span style={{ fontSize: 10, color: MUTED, display: "block", textTransform: "uppercase" }}>Recovery</span>
                <strong style={{ fontSize: 12, color: G2 }}>Excellent</strong>
              </div>
              <div>
                <span style={{ fontSize: 10, color: MUTED, display: "block", textTransform: "uppercase" }}>Target Area</span>
                <strong style={{ fontSize: 12, color: TEXT, overflow: "hidden", textOverflow: "ellipsis", display: "block", whiteSpace: "nowrap" }}>
                  {rec.exercises.split(",")[0]}
                </strong>
              </div>
            </div>

            <p style={{ fontSize: 12, color: MUTED, lineHeight: 1.5 }}>
              {rec.reason}
            </p>
          </div>

          {/* Mini Stats Row */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <div className="premium-glow-card" style={{ padding: "16px 20px", borderRadius: 20, display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ fontSize: 24 }}>⚡</span>
              <div>
                <span style={{ fontSize: 10, color: MUTED, textTransform: "uppercase" }}>Training Streak</span>
                <strong style={{ fontSize: 16, color: TEXT, display: "block", marginTop: 2 }}>{streak} Days</strong>
              </div>
            </div>

            <div className="premium-glow-card" style={{ padding: "16px 20px", borderRadius: 20, display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ fontSize: 24 }}>🏋️</span>
              <div>
                <span style={{ fontSize: 10, color: MUTED, textTransform: "uppercase" }}>Weekly Volume</span>
                <strong style={{ fontSize: 16, color: TEXT, display: "block", marginTop: 2 }}>{totalVolume.toLocaleString()} kg</strong>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT BLOCK: FITOS READINESS INDEX */}
        <div 
          className="premium-glow-card"
          style={{
            borderRadius: 20,
            padding: "24px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between"
          }}
        >
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 800, color: TEXT }}>📊 FitOS Readiness Index</h3>
            <p style={{ fontSize: 11, color: MUTED, marginTop: 4, marginBottom: 16 }}>
              Aggregated scores based on training, hydration compliance, and nervous system sleep logs.
            </p>

            <div style={{ display: "flex", alignItems: "center", gap: 24, marginBottom: 20 }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                <span style={{ fontSize: 44, fontWeight: 900, color: G }} className="stat-number">{fitnessScore}</span>
                <span style={{ fontSize: 10, color: MUTED, textTransform: "uppercase", marginTop: -4 }}>Index Score</span>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 6 }}>
                  <span>Overall Grade</span>
                  <strong style={{ color: G }}>{fitnessScore > 84 ? "A+ Excellent" : fitnessScore > 69 ? "B Good" : "C Moderate"}</strong>
                </div>
                {/* Custom bar grid representation */}
                <div style={{ display: "flex", gap: 4, height: 8 }}>
                  {Array.from({ length: 10 }).map((_, idx) => {
                    const threshold = (idx + 1) * 10;
                    const isActive = fitnessScore >= threshold;
                    return (
                      <div
                        key={idx}
                        style={{
                          flex: 1,
                          height: "100%",
                          borderRadius: 2,
                          background: isActive ? G : `${BORDER}88`
                        }}
                      />
                    );
                  })}
                </div>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 12, borderTop: `1px solid ${BORDER}`, paddingTop: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                <span style={{ color: MUTED }}>Training Consistency</span>
                <strong style={{ color: TEXT }} className="digit-mono">{trainingScore} / 30</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                <span style={{ color: MUTED }}>Nutrition Compliance</span>
                <strong style={{ color: TEXT }} className="digit-mono">{nutritionScore} / 30</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                <span style={{ color: MUTED }}>Sleep & Recovery</span>
                <strong style={{ color: TEXT }} className="digit-mono">{sleepScore} / 20</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                <span style={{ color: MUTED }}>Goal Streak Target</span>
                <strong style={{ color: TEXT }} className="digit-mono">{consistencyScore} / 20</strong>
              </div>
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: MUTED, borderTop: `1px solid ${BORDER}`, paddingTop: 12, marginTop: 12 }}>
            <span>Water Target: <strong>3.0L</strong></span>
            <span>Sleep: <strong>{sleepScore > 14 ? "Excellent" : "Needs work"}</strong></span>
          </div>
        </div>

      </div>

    </div>
  );
}
