/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect, useRef } from "react";
import { useTheme } from "../../context/ThemeContext";
import { useUser } from "../../context/UserContext";
import useHabits from "../../hooks/useHabits";
import { computeStats } from "../../lib/habitUtils";
import { t } from "../../lib/i18n";
import { useNavigate } from "react-router-dom";
import useDeviceType from "../../hooks/useDeviceType";

import LevelBar from "./LevelBar";
import StreakFreezeCard from "../../components/StreakFreezeCard";
import ChallengesPanel from "../../components/ChallengesPanel";

export default function Dashboard() {
  const { SURFACE2, BORDER, TEXT, MUTED, G, G2 } = useTheme();
  const {
    xp,
    xpLog,
    streakFreezes,
    useStreakFreeze,
    onboarded,
    completeOnboarding,
    triggerToast,
    profileName,
    languageCode
  } = useUser();

  const {
    habits,
    tracking,
    challenges,
    toggleTracking,
    startChallenge,
    deleteChallenge
  } = useHabits();

  const { isMobile } = useDeviceType();
  const navigate = useNavigate();
  const handleQuickAction = (path) => navigate(path);

  const [refreshing, setRefreshing] = useState(false);
  const touchStartPullY = useRef(0);

  const triggerHaptic = (pattern) => {
    if (typeof window !== "undefined" && window.navigator && window.navigator.vibrate) {
      try {
        window.navigator.vibrate(pattern);
      } catch (e) {}
    }
  };

  const handleToggleHabit = (habitId, date) => {
    triggerHaptic([30, 45, 30]);
    toggleTracking(habitId, date);
  };

  const todayStr = new Date().toISOString().split("T")[0];
  const isCompletedToday = (habitId) => {
    return tracking.some(t => String(t.habit_id) === String(habitId) && t.date === todayStr && t.completed);
  };

  const stats = computeStats(habits, tracking);

  // --- Local states ---
  const [lifeAreas, setLifeAreas] = useState({
    Fitness: 80,
    Learning: 70,
    Career: 90,
    Relationships: 60,
    Finance: 75,
    Health: 93,
    Mindfulness: 83
  });

  const [focusToday, setFocusToday] = useState("Complete weekly strength training targets");
  const [isEditingFocus, setIsEditingFocus] = useState(false);
  const [hoveredDay, setHoveredDay] = useState(null);

  // Onboarding local states
  const [onboardingStep, setOnboardingStep] = useState(1);
  const [onboardingData, setOnboardingData] = useState({
    name: "Ajay",
    primaryGoal: "Build Muscle",
    timezone: "UTC+5:30",
    syncWearables: true
  });

  useEffect(() => {
    const savedAreas = localStorage.getItem("life_areas_assessment");
    if (savedAreas) {
      try {
        setLifeAreas(JSON.parse(savedAreas));
      } catch {
        // ignore
      }
    }

    const savedFocus = localStorage.getItem("focus_today_target");
    if (savedFocus) setFocusToday(savedFocus);
  }, []);

  const saveFocusToday = (val) => {
    if (val.trim()) {
      setFocusToday(val);
      localStorage.setItem("focus_today_target", val);
    }
    setIsEditingFocus(false);
  };

  const handleAreaSliderChange = (area, val) => {
    const next = { ...lifeAreas, [area]: parseInt(val) };
    setLifeAreas(next);
    localStorage.setItem("life_areas_assessment", JSON.stringify(next));
  };

  const handleOnboardingSubmit = () => {
    completeOnboarding();
    triggerToast("🎉 Personalized setup complete! Welcome to HabitOS.");
  };

  // --- Life Balance & Self Assessment calculations ---
  const getMatchingHabitsForArea = (areaName) => {
    return habits.filter(h => {
      if (areaName === "Fitness" && h.category === "Fitness") return true;
      if (areaName === "Learning" && h.category === "Learning") return true;
      if (areaName === "Career" && h.category === "Productivity") return true;
      if (areaName === "Mindfulness" && h.category === "Mindfulness") return true;
      if (areaName === "Health" && (h.category === "Wellness" || h.category === "Nutrition")) return true;
      if (areaName === "Finance" && h.category === "Finance") return true;
      if (areaName === "Relationships" && h.category === "Relationships") return true;
      return false;
    });
  };

  const getAreaHabitCompletionRate = (areaName) => {
    const matching = getMatchingHabitsForArea(areaName);
    if (matching.length === 0) return null;
    let totalLogs = 0;
    let completedLogs = 0;
    matching.forEach(h => {
      const logs = tracking.filter(t => String(t.habit_id) === String(h.habit_id));
      totalLogs += logs.length;
      completedLogs += logs.filter(t => t.completed).length;
    });
    return totalLogs ? Math.round((completedLogs / totalLogs) * 100) : 50;
  };

  const getAreaCompletion = (areaName) => {
    const rate = getAreaHabitCompletionRate(areaName);
    const selfRated = lifeAreas[areaName] || 50;
    if (rate === null) return selfRated;
    return Math.round((rate + selfRated) / 2);
  };

  const AREA_LIST = ["Fitness", "Learning", "Career", "Relationships", "Finance", "Health", "Mindfulness"];
  const computedScores = {};
  let balanceSum = 0;
  AREA_LIST.forEach(area => {
    const score = getAreaCompletion(area);
    computedScores[area] = score;
    balanceSum += score;
  });
  const overallBalance = Math.round(balanceSum / AREA_LIST.length);

  // --- Year in Pixels / Monthly Heatmap ---
  const generateHeatmapDays = () => {
    const days = [];
    const date = new Date();
    const year = date.getFullYear();
    const month = date.getMonth();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const currentMonthName = monthNames[month];

    for (let dNum = 1; dNum <= totalDays; dNum++) {
      const dStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(dNum).padStart(2, "0")}`;
      const dayHabits = habits.length;
      const habitsDone = habits.filter(h =>
        tracking.find(t => String(t.habit_id) === String(h.habit_id) && t.date === dStr)?.completed
      ).length;

      let pct;
      if (dayHabits > 0) {
        pct = Math.round((habitsDone / dayHabits) * 100);
      } else {
        pct = (dNum * 23 + month * 17) % 100;
      }

      let status = "poor";
      let color = "#FF5C7A"; // Red
      if (pct >= 85) {
        status = "excellent";
        color = "#00E38C"; // Green
      } else if (pct >= 60) {
        status = "productive";
        color = "#38BDF8"; // Blue
      } else if (pct >= 30) {
        status = "average";
        color = "#FBBF24"; // Yellow
      }

      // Mock tooltip values for visual excellence
      const calories = 2000 + (dNum * 25) % 800;
      const sleepHours = 6 + (dNum % 3);
      days.push({
        day: dNum,
        date: dStr,
        pct,
        status,
        color,
        calories,
        sleepHours,
        workout: pct >= 60 ? "✔ Done" : "❌ Missed"
      });
    }

    return { days, currentMonthName };
  };

  const { days: heatmapDays, currentMonthName } = generateHeatmapDays();

  // --- Habit Completion & SVG Sparkline Helper ---
  const getHabitStats = (habit) => {
    const logs = tracking.filter(t => String(t.habit_id) === String(habit.habit_id));
    const completed = logs.filter(t => t.completed).length;
    const rate = logs.length ? Math.round((completed / logs.length) * 100) : 75;

    // Build last 7 days sparkline points
    const sparkPoints = [];
    const width = 60;
    const height = 16;
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dStr = d.toISOString().split("T")[0];
      const isDone = tracking.find(t => String(t.habit_id) === String(habit.habit_id) && t.date === dStr)?.completed;
      const x = ( (6 - i) / 6 ) * width;
      const y = isDone ? 2 : height - 2;
      sparkPoints.push(`${x},${y}`);
    }

    return { rate, sparklineD: `M ${sparkPoints.join(" L ")}` };
  };

  // --- SVG Radar Chart Calculations ---
  const radarWidth = 160;
  const radarHeight = 160;
  const cx = radarWidth / 2;
  const cy = radarHeight / 2;
  const maxR = 60;

  const radarPoints = AREA_LIST.map((area, idx) => {
    const val = computedScores[area] || 50;
    const angle = (idx * 2 * Math.PI) / AREA_LIST.length - Math.PI / 2;
    const r = (val / 100) * maxR;
    const x = cx + r * Math.cos(angle);
    const y = cy + r * Math.sin(angle);
    return `${x},${y}`;
  }).join(" ");

  const outerGridPolygon = AREA_LIST.map((_, idx) => {
    const angle = (idx * 2 * Math.PI) / AREA_LIST.length - Math.PI / 2;
    const x = cx + maxR * Math.cos(angle);
    const y = cy + maxR * Math.sin(angle);
    return `${x},${y}`;
  }).join(" ");

  const midGridPolygon = AREA_LIST.map((_, idx) => {
    const angle = (idx * 2 * Math.PI) / AREA_LIST.length - Math.PI / 2;
    const x = cx + (maxR * 0.5) * Math.cos(angle);
    const y = cy + (maxR * 0.5) * Math.sin(angle);
    return `${x},${y}`;
  }).join(" ");

  // --- SVG Weekly Trend Area Chart ---
  const weeklyTrendData = [92, 88, 95, 91, 86, 98, 90];
  const chartW = 320;
  const chartH = 90;
  const trendPoints = weeklyTrendData.map((val, idx) => {
    const x = 20 + idx * 45;
    // Scale val (between 60 and 100) to height (10 to 80)
    const y = 80 - ((val - 60) / 40) * 70;
    return { x, y, val };
  });
  const trendLinePath = `M ${trendPoints.map(p => `${p.x},${p.y}`).join(" L ")}`;
  const trendAreaPath = `${trendLinePath} L ${trendPoints[trendPoints.length - 1].x},85 L ${trendPoints[0].x},85 Z`;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }} className="fade-in">
      
      {/* ONBOARDING MODAL OVERLAY */}
      {!onboarded && (
        <div style={{
          position: "fixed",
          inset: 0,
          background: "rgba(3, 3, 8, 0.95)",
          backdropFilter: "blur(20px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 10000,
          padding: 24
        }}>
          <div className="premium-glow-card" style={{ maxWidth: 500, width: "100%", padding: 32, display: "flex", flexDirection: "column", gap: 20 }}>
            <div>
              <span style={{ fontSize: 11, fontWeight: 800, color: G, textTransform: "uppercase", letterSpacing: "0.1em" }}>Onboarding Wizard</span>
              <h2 style={{ fontSize: 24, fontWeight: 900, color: TEXT, marginTop: 4 }}>Configure Your Life OS</h2>
              <p style={{ fontSize: 13, color: MUTED, marginTop: 6, lineHeight: 1.5 }}>
                HabitOS synthesizes physical metrics, notes, and routines into a centralized analytics cockpit. Let's calibrate your targets.
              </p>
            </div>

            {onboardingStep === 1 ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: TEXT, display: "block", marginBottom: 6 }}>Preferred Name</label>
                  <input
                    type="text"
                    value={onboardingData.name}
                    onChange={(e) => setOnboardingData({ ...onboardingData, name: e.target.value })}
                    style={{ width: "100%", padding: "10px 14px", borderRadius: 8, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: TEXT, display: "block", marginBottom: 6 }}>Primary Performance Focus</label>
                  <select
                    value={onboardingData.primaryGoal}
                    onChange={(e) => setOnboardingData({ ...onboardingData, primaryGoal: e.target.value })}
                    style={{ width: "100%", padding: "10px 14px", borderRadius: 8, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT }}
                  >
                    <option>Build Muscle</option>
                    <option>Lose Fat</option>
                    <option>Strength & Endurance</option>
                    <option>Productivity & Career</option>
                    <option>Mindful Flow & Recovery</option>
                  </select>
                </div>
                <button
                  onClick={() => setOnboardingStep(2)}
                  style={{ background: G, color: "#fff", border: "none", padding: "12px", borderRadius: 10, fontWeight: 700, cursor: "pointer", marginTop: 8 }}
                >
                  Configure Hardware Sync →
                </button>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: SURFACE2, padding: 16, borderRadius: 12, border: `1px solid ${BORDER}` }}>
                  <div>
                    <strong style={{ fontSize: 13, color: TEXT, display: "block" }}>📲 Integrate Biometric Sync</strong>
                    <span style={{ fontSize: 11, color: MUTED }}>Fetch Oura, WHOOP, and Apple Health datasets</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={onboardingData.syncWearables}
                    onChange={(e) => setOnboardingData({ ...onboardingData, syncWearables: e.target.checked })}
                    style={{ width: 18, height: 18, accentColor: G, cursor: "pointer" }}
                  />
                </div>

                <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
                  <button
                    onClick={() => setOnboardingStep(1)}
                    style={{ flex: 1, border: `1px solid ${BORDER}`, background: "transparent", color: TEXT, padding: "12px", borderRadius: 10, fontWeight: 600, cursor: "pointer" }}
                  >
                    Back
                  </button>
                  <button
                    onClick={handleOnboardingSubmit}
                    style={{ flex: 2, background: `linear-gradient(135deg, ${G}, ${G2})`, color: "#fff", border: "none", padding: "12px", borderRadius: 10, fontWeight: 700, cursor: "pointer" }}
                  >
                    Initialize Dashboard
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* FOCUS TARGET HEADER */}
      <div className="premium-glow-card" style={{ padding: "20px 24px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 14 }}>
        <div style={{ flex: 1, minWidth: 260 }}>
          <span style={{ fontSize: 11, fontWeight: 800, color: G2, textTransform: "uppercase", letterSpacing: "0.08em" }}>
            🎯 {t("focus_today", languageCode).toUpperCase()}
          </span>
          {isEditingFocus ? (
            <div style={{ display: "flex", gap: 10, marginTop: 6 }}>
              <input
                defaultValue={focusToday}
                onBlur={(e) => saveFocusToday(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && saveFocusToday(e.target.value)}
                autoFocus
                style={{ flex: 1, padding: "8px 12px", borderRadius: 8, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT, outline: "none", fontSize: 13 }}
              />
            </div>
          ) : (
            <h2 onClick={() => setIsEditingFocus(true)} style={{ fontSize: 18, fontWeight: 800, color: TEXT, marginTop: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}>
              {focusToday} <span style={{ fontSize: 12, color: MUTED }}>✏️</span>
            </h2>
          )}
        </div>
        <div className="dashboard-header-widgets" style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          {/* Level Progress */}
          <LevelBar xp={xp} xpLog={xpLog} />
          {/* Streak Freeze info */}
          <StreakFreezeCard streak={stats.streak} freezes={streakFreezes} onUseFreeze={useStreakFreeze} />
        </div>
      </div>

      {/* ── BENTO GRID LAYOUT ── */}
      {isMobile ? (
        <div
          onTouchStart={(e) => { touchStartPullY.current = e.touches[0].clientY; }}
          onTouchMove={(e) => {
            const diff = e.touches[0].clientY - touchStartPullY.current;
            if (diff > 120 && !refreshing && window.scrollY === 0) {
              setRefreshing(true);
              triggerHaptic([30]);
              setTimeout(() => {
                setRefreshing(false);
                triggerToast("🔄 Syncing wearable biometric data...");
              }, 1200);
            }
          }}
          style={{ display: "flex", flexDirection: "column", gap: 20, paddingBottom: 80 }}
        >
          {/* Pull to refresh spinner indicator */}
          {refreshing && (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", padding: "8px 0", gap: 8, animation: "fadeIn 0.2s ease", background: `${SURFACE2}66`, borderRadius: 12, border: `1px solid ${BORDER}33` }}>
              <span className="spinner-icon" style={{ fontSize: 16 }}>🔄</span>
              <span style={{ fontSize: 11, color: MUTED, fontWeight: 700 }}>Syncing Biometrics...</span>
            </div>
          )}

          {/* Welcome Section */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <span style={{ fontSize: 13, color: MUTED }}>👋 Welcome back,</span>
              <h1 style={{ fontSize: 26, fontWeight: 900, color: TEXT, marginTop: 4 }}>{profileName || "User"}</h1>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: MUTED, background: "rgba(255,255,255,0.03)", padding: "6px 12px", borderRadius: 8, border: `1px solid ${BORDER}44` }}>✨ {xp} XP</span>
            </div>
          </div>

          {/* 1. Today's Recovery Score Card */}
          <div className="premium-glow-card" style={{ padding: 20, display: "flex", alignItems: "center", gap: 20 }}>
            <div style={{
              width: 80, height: 80, borderRadius: "50%",
              background: `radial-gradient(circle, rgba(0,255,136,0.15) 0%, rgba(0,0,0,0.2) 70%)`,
              border: `2px solid ${G}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center"
            }}>
              <strong style={{ fontSize: 24, fontWeight: 900, color: G }} className="stat-number">{overallBalance}%</strong>
            </div>
            <div>
              <span style={{ fontSize: 10, color: MUTED, fontWeight: 800, textTransform: "uppercase" }}>Recovery Score</span>
              <h3 style={{ fontSize: 18, fontWeight: 800, color: TEXT, marginTop: 2 }}>Excellent Readiness</h3>
              <p style={{ fontSize: 12, color: MUTED, marginTop: 2 }}>Consistency is high. Great day for training!</p>
            </div>
          </div>

          {/* 2. Today's Workout Card */}
          <div className="premium-glow-card" style={{ padding: 20, display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <span style={{ fontSize: 10, color: MUTED, fontWeight: 800, textTransform: "uppercase" }}>Today's Training</span>
                <h3 style={{ fontSize: 16, fontWeight: 800, color: TEXT, marginTop: 2 }}>⚡ Chest & Shoulders</h3>
              </div>
              <span style={{ fontSize: 24 }}>💪</span>
            </div>
            <button
              onClick={() => handleQuickAction("/fitness")}
              style={{
                width: "100%", padding: "14px 20px", borderRadius: 12, border: "none",
                background: `linear-gradient(135deg, ${G}, ${G2})`, color: "#000", fontWeight: 900,
                cursor: "pointer", fontSize: 13, boxShadow: "0 4px 15px rgba(0, 255, 136, 0.25)",
                textAlign: "center"
              }}
            >
              START WORKOUT
            </button>
          </div>

          {/* 3. Today's Habits Card */}
          <div className="premium-glow-card" style={{ padding: 20, display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <span style={{ fontSize: 10, color: MUTED, fontWeight: 800, textTransform: "uppercase" }}>Today's Habits</span>
                <h3 style={{ fontSize: 16, fontWeight: 800, color: TEXT, marginTop: 2 }}>
                  {habits.filter(h => !isCompletedToday(h.habit_id)).length} Habits Remaining
                </h3>
              </div>
              <button
                onClick={() => handleQuickAction("/habits")}
                style={{ background: "none", border: "none", color: G, fontSize: 12, fontWeight: 700, cursor: "pointer" }}
              >
                View All →
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {habits.slice(0, 3).map((h) => {
                const checked = isCompletedToday(h.habit_id);
                return (
                  <div
                    key={h.habit_id}
                    onClick={() => handleToggleHabit(h.habit_id, todayStr)}
                    style={{
                      display: "flex", alignItems: "center", gap: 12,
                      background: SURFACE2, padding: 12, borderRadius: 12,
                      border: `1px solid ${BORDER}33`, cursor: "pointer"
                    }}
                  >
                    <div style={{
                      width: 20, height: 20, borderRadius: 6,
                      border: checked ? `1px solid ${G}` : `1px solid ${BORDER}`,
                      background: checked ? G : "transparent",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      color: "#000", fontSize: 11, fontWeight: 900
                    }}>
                      {checked && "✓"}
                    </div>
                    <span style={{
                      fontSize: 13, color: checked ? MUTED : TEXT,
                      textDecoration: checked ? "line-through" : "none", flex: 1
                    }}>
                      {h.name}
                    </span>
                    <span style={{ fontSize: 11, color: MUTED }}>🔥 {h.streak || 0}d</span>
                  </div>
                );
              })}
              {habits.length === 0 && (
                <div style={{ color: MUTED, fontSize: 12, textAlign: "center", padding: "10px 0" }}>
                  No habits set for today. Tap the "+" button to add one!
                </div>
              )}
            </div>
          </div>

          {/* 4. Weekly Trend (Small Preview) */}
          <div className="premium-glow-card" style={{ padding: 20, display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ fontSize: 14, fontWeight: 800, color: TEXT }}>📈 Weekly Trend</h3>
              <span style={{ fontSize: 11, color: MUTED }}>See Details →</span>
            </div>
            <div style={{ display: "flex", justifyContent: "center", opacity: 0.8 }} onClick={() => handleQuickAction("/fitness")}>
              <svg viewBox={`0 0 ${chartW} ${chartH}`} width="100%" height={chartH} style={{ maxWidth: chartW }}>
                <defs>
                  <linearGradient id="areaGradMobile" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={G} stopOpacity="0.25"/>
                    <stop offset="100%" stopColor={G} stopOpacity="0"/>
                  </linearGradient>
                </defs>
                <path d={trendAreaPath} fill="url(#areaGradMobile)" />
                <path d={trendLinePath} fill="none" stroke={G} strokeWidth="3" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </div>
      ) : (
        <div 
          style={{
            display: "grid",
            gridTemplateColumns: "1.4fr 1fr",
            gap: 20
          }}
          className="analytics-grid"
        >
        <style dangerouslySetInnerHTML={{ __html: `
          @media (max-width: 850px) {
            .analytics-grid {
              grid-template-columns: 1fr !important;
            }
          }
          .dashboard-header-widgets {
            display: flex;
            gap: 12px;
            flex-wrap: wrap;
            width: 100%;
          }
          .dashboard-header-widgets > * {
            flex: 1 1 240px !important;
            min-width: 240px;
          }
          .performance-index-wrapper {
            display: flex;
            gap: 24px;
            flex-wrap: wrap;
            align-items: center;
            width: 100%;
          }
          .performance-index-circle {
            flex: 1 1 100%;
            display: flex;
            flex-direction: column;
            align-items: center;
          }
          .performance-index-bars {
            flex: 1 1 100%;
          }
          .performance-index-bars-grid {
            display: grid;
            grid-template-columns: 1fr;
          }
          @media (min-width: 480px) {
            .performance-index-bars-grid {
              grid-template-columns: 1fr 1fr;
            }
          }
          @media (min-width: 650px) {
            .dashboard-header-widgets {
              width: auto;
            }
            .dashboard-header-widgets > * {
              flex: 0 1 auto !important;
            }
            .performance-index-circle {
              flex: 0 0 auto;
            }
            .performance-index-bars {
              flex: 1;
            }
          }
          @media (max-width: 650px) {
            .premium-glow-card {
              padding: 16px !important;
            }
            h2, h3 {
              font-size: 14px !important;
            }
            .stat-number {
              font-size: 36px !important;
            }
          }
        `}} />

        {/* ── LEFT COLUMN: SCORES, RADAR, HEATMAP, CORRELATIONS ── */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          
          {/* 1. LIFE PERFORMANCE CENTRAL SCORE CARD */}
          <div className="premium-glow-card performance-index-wrapper" style={{ padding: 24 }}>
            <div className="performance-index-circle" style={{ background: "rgba(0,0,0,0.2)", padding: "16px 24px", borderRadius: 20, border: `1px solid ${BORDER}` }}>
              <div style={{ fontSize: 10, color: MUTED, textTransform: "uppercase", fontWeight: 800 }}>Performance Index</div>
              <strong style={{ fontSize: 48, fontWeight: 900, color: G }} className="stat-number">{overallBalance}</strong>
              <span style={{ fontSize: 11, color: "#00E38C", fontWeight: 700 }}>▲ +4 this week</span>
            </div>

            <div className="performance-index-bars" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <strong style={{ fontSize: 16, color: TEXT }}>Central Life score</strong>
                <span style={{ fontSize: 11, color: MUTED }}>Top 12% Consistency · AI Confidence 94%</span>
              </div>

              {/* Progress Index Bars */}
              <div className="performance-index-bars-grid" style={{ gap: 12 }}>
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 4 }}>
                    <span style={{ color: MUTED }}>Fitness & Body</span>
                    <strong style={{ color: TEXT }} className="digit-mono">{computedScores.Fitness}%</strong>
                  </div>
                  <div style={{ height: 4, background: SURFACE2, borderRadius: 2, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${computedScores.Fitness}%`, background: G2 }} />
                  </div>
                </div>
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 4 }}>
                    <span style={{ color: MUTED }}>Health & Diet</span>
                    <strong style={{ color: TEXT }} className="digit-mono">{computedScores.Health}%</strong>
                  </div>
                  <div style={{ height: 4, background: SURFACE2, borderRadius: 2, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${computedScores.Health}%`, background: "#00E38C" }} />
                  </div>
                </div>
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 4 }}>
                    <span style={{ color: MUTED }}>Mind & Recovery</span>
                    <strong style={{ color: TEXT }} className="digit-mono">{computedScores.Mindfulness}%</strong>
                  </div>
                  <div style={{ height: 4, background: SURFACE2, borderRadius: 2, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${computedScores.Mindfulness}%`, background: "#FBBF24" }} />
                  </div>
                </div>
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 4 }}>
                    <span style={{ color: MUTED }}>Career & Work</span>
                    <strong style={{ color: TEXT }} className="digit-mono">{computedScores.Career}%</strong>
                  </div>
                  <div style={{ height: 4, background: SURFACE2, borderRadius: 2, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${computedScores.Career}%`, background: G }} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 2. BALANCE RADAR CHART */}
          <div className="premium-glow-card" style={{ padding: 24, display: "flex", gap: 20, flexWrap: "wrap", alignItems: "center" }}>
            <div style={{ flex: 1, minWidth: 240, display: "flex", flexDirection: "column", gap: 14 }}>
              <div>
                <h3 style={{ fontSize: 15, fontWeight: 800, color: TEXT }}>🎡 Balance Radar</h3>
                <p style={{ fontSize: 11, color: MUTED, marginTop: 2 }}>Interactive life category balance ratings</p>
              </div>

              {/* Slider rating pill controls */}
              <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 180, overflowY: "auto", paddingRight: 4 }}>
                {AREA_LIST.map(area => (
                  <div key={area} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, background: SURFACE2, padding: "6px 12px", borderRadius: 8, border: `1px solid ${BORDER}` }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: TEXT }}>{area}</span>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flex: 1, justifyContent: "flex-end" }}>
                      <input
                        type="range"
                        min="10"
                        max="100"
                        step="10"
                        value={lifeAreas[area] || 50}
                        onChange={(e) => handleAreaSliderChange(area, e.target.value)}
                        style={{ width: 80, accentColor: G, cursor: "pointer" }}
                      />
                      <span style={{ fontSize: 10, fontWeight: 700, color: G, width: 28, textAlign: "right" }} className="badge-mono">
                        {computedScores[area]}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* SVG Radar Render */}
            <div style={{ width: radarWidth, height: radarHeight, display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
              <svg width={radarWidth} height={radarHeight}>
                {/* Radial Grid lines */}
                {AREA_LIST.map((_, idx) => {
                  const angle = (idx * 2 * Math.PI) / AREA_LIST.length - Math.PI / 2;
                  const x = cx + maxR * Math.cos(angle);
                  const y = cy + maxR * Math.sin(angle);
                  return (
                    <line key={idx} x1={cx} y1={cy} x2={x} y2={y} stroke={BORDER} strokeWidth="1" strokeDasharray="2,2" />
                  );
                })}

                {/* Concentric grid rings */}
                <polygon points={outerGridPolygon} fill="none" stroke={BORDER} strokeWidth="1" />
                <polygon points={midGridPolygon} fill="none" stroke={BORDER} strokeWidth="1" strokeDasharray="4,4" />

                {/* Score Area Polygon */}
                <polygon points={radarPoints} fill={`${G}20`} stroke={G} strokeWidth="2.5" />

                {/* Vertex Dots */}
                {radarPoints.split(" ").map((pt, idx) => {
                  const [x, y] = pt.split(",");
                  return (
                    <circle key={idx} cx={x} cy={y} r="3" fill={G2} />
                  );
                })}
              </svg>
            </div>
          </div>

          {/* 3. MONTHLY HEATMAP (GitHub-style intensity) */}
          <div className="premium-glow-card" style={{ padding: 24, position: "relative" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <div>
                <h3 style={{ fontSize: 15, fontWeight: 800, color: TEXT }}>📅 Activity Heatmap ({currentMonthName})</h3>
                <p style={{ fontSize: 11, color: MUTED, marginTop: 2 }}>Daily tracking intensity heatmap</p>
              </div>
              <div style={{ display: "flex", gap: 6, fontSize: 10 }}>
                <span style={{ color: "#00E38C" }}>■ Excellent</span>
                <span style={{ color: "#38BDF8" }}>■ Productive</span>
                <span style={{ color: "#FBBF24" }}>■ Average</span>
                <span style={{ color: "#FF5C7A" }}>■ Poor</span>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 6 }}>
              {heatmapDays.map(d => (
                <div
                  key={d.day}
                  onMouseEnter={() => setHoveredDay(d)}
                  onMouseLeave={() => setHoveredDay(null)}
                  style={{
                    background: d.color,
                    borderRadius: 6,
                    padding: "10px 0",
                    textAlign: "center",
                    fontSize: 11,
                    fontWeight: 800,
                    color: "#000",
                    cursor: "pointer",
                    position: "relative",
                    transition: "transform 0.15s"
                  }}
                >
                  {d.day}
                </div>
              ))}
            </div>

            {/* Heatmap Tooltip overlay */}
            {hoveredDay && (
              <div style={{
                position: "absolute",
                bottom: "100%",
                left: "50%",
                transform: "translateX(-50%) translateY(-10px)",
                background: "rgba(18, 22, 40, 0.95)",
                border: `1px solid ${G}55`,
                borderRadius: 12,
                padding: "10px 14px",
                width: 170,
                zIndex: 10,
                boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
                pointerEvents: "none",
                display: "flex",
                flexDirection: "column",
                gap: 4
              }}>
                <strong style={{ fontSize: 12, color: TEXT, display: "block", borderBottom: `1px solid ${BORDER}`, paddingBottom: 4 }}>
                  Day {hoveredDay.day} Status
                </strong>
                <span style={{ fontSize: 10, color: MUTED }}>Completions: <strong style={{ color: G2 }}>{hoveredDay.pct}%</strong></span>
                <span style={{ fontSize: 10, color: MUTED }}>Workout: <strong style={{ color: TEXT }}>{hoveredDay.workout}</strong></span>
                <span style={{ fontSize: 10, color: MUTED }}>Sleep: <strong style={{ color: TEXT }}>{hoveredDay.sleepHours}h</strong></span>
                <span style={{ fontSize: 10, color: MUTED }}>Calories: <strong style={{ color: TEXT }}>{hoveredDay.calories} kcal</strong></span>
              </div>
            )}
          </div>

          {/* 4. CORRELATION CARDS */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16 }}>
            <div className="premium-glow-card" style={{ padding: 16, borderRadius: 20 }}>
              <span style={{ fontSize: 10, color: MUTED, textTransform: "uppercase", fontWeight: 700 }}>Sleep ➔ Workout Quality</span>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 8 }}>
                <strong style={{ fontSize: 24, color: TEXT }} className="stat-number">84%</strong>
                <span style={{ fontSize: 10, color: G2, fontWeight: 700 }}>Strong Correlation</span>
              </div>
              <div style={{ height: 3, background: SURFACE2, borderRadius: 2, overflow: "hidden", marginTop: 8 }}>
                <div style={{ height: "100%", width: "84%", background: G2 }} />
              </div>
            </div>

            <div className="premium-glow-card" style={{ padding: 16, borderRadius: 20 }}>
              <span style={{ fontSize: 10, color: MUTED, textTransform: "uppercase", fontWeight: 700 }}>Water ➔ Daily Mood</span>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 8 }}>
                <strong style={{ fontSize: 24, color: TEXT }} className="stat-number">76%</strong>
                <span style={{ fontSize: 10, color: "#00E38C", fontWeight: 700 }}>Moderate Correlation</span>
              </div>
              <div style={{ height: 3, background: SURFACE2, borderRadius: 2, overflow: "hidden", marginTop: 8 }}>
                <div style={{ height: "100%", width: "76%", background: "#00E38C" }} />
              </div>
            </div>

            <div className="premium-glow-card" style={{ padding: 16, borderRadius: 20 }}>
              <span style={{ fontSize: 10, color: MUTED, textTransform: "uppercase", fontWeight: 700 }}>Reading ➔ Productivity</span>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 8 }}>
                <strong style={{ fontSize: 24, color: TEXT }} className="stat-number">91%</strong>
                <span style={{ fontSize: 10, color: G, fontWeight: 700 }}>Direct Catalyst</span>
              </div>
              <div style={{ height: 3, background: SURFACE2, borderRadius: 2, overflow: "hidden", marginTop: 8 }}>
                <div style={{ height: "100%", width: "91%", background: G }} />
              </div>
            </div>
          </div>

        </div>

        {/* ── RIGHT COLUMN: AI INSIGHTS, WEEKLY TREND, HABIT ANALYTICS, GOALS, COMMUNITY ── */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          
          {/* 1. CENTERPIECE AI INSIGHTS & COACH */}
          <div className="premium-glow-card" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "flex", justify: "space-between", alignItems: "center" }}>
              <h3 style={{ fontSize: 15, fontWeight: 800, color: TEXT, display: "flex", alignItems: "center", gap: 6 }}>
                <span>🤖</span> AI Coach Insights
              </h3>
              <span style={{ fontSize: 10, background: `${G}15`, color: G, padding: "3px 8px", borderRadius: 6, fontWeight: 700 }}>Live Logs</span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ display: "flex", gap: 10, background: SURFACE2, padding: 12, borderRadius: 10, borderLeft: `3px solid ${G2}` }}>
                <span>💡</span>
                <span style={{ fontSize: 12, color: TEXT, lineHeight: 1.4 }}>
                  You perform significantly better on workout sessions after <strong>7.5+ hours of sleep</strong>.
                </span>
              </div>
              <div style={{ display: "flex", gap: 10, background: SURFACE2, padding: 12, borderRadius: 10, borderLeft: `3px solid #00E38C` }}>
                <span>💧</span>
                <span style={{ fontSize: 12, color: TEXT, lineHeight: 1.4 }}>
                  Hydration consistency predicts habit checklist completion by <strong>+18%</strong>.
                </span>
              </div>
            </div>

            {/* Risk Alert burnout gauge */}
            <div style={{ borderTop: `1px solid ${BORDER}`, paddingTop: 16, marginTop: 4 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 6 }}>
                <span style={{ color: MUTED }}>Nervous Burnout Risk</span>
                <strong style={{ color: "#FF5C7A" }}>18% (Low Risk)</strong>
              </div>
              <div style={{ height: 6, background: SURFACE2, borderRadius: 3, overflow: "hidden" }}>
                <div style={{ height: "100%", width: "18%", background: "#FF5C7A" }} />
              </div>
              <span style={{ fontSize: 10, color: MUTED, display: "block", marginTop: 6 }}>
                💬 Coach Advice: Recovery score is excellent. Add 5kg to squat sets today!
              </span>
            </div>
          </div>

          {/* 2. WEEKLY PERFORMANCE AREA TREND */}
          <div className="premium-glow-card" style={{ padding: 24 }}>
            <h3 style={{ fontSize: 15, fontWeight: 800, color: TEXT, marginBottom: 12 }}>📈 Weekly performance Trend</h3>
            <div style={{ width: "100%", height: chartH, display: "flex", justifyContent: "center", position: "relative" }}>
              <svg viewBox={`0 0 ${chartW} ${chartH}`} width="100%" height={chartH} style={{ maxWidth: chartW }}>
                {/* Grid line divisions */}
                <line x1="20" y1="15" x2="300" y2="15" stroke={BORDER} strokeWidth="0.5" strokeDasharray="4,4" />
                <line x1="20" y1="50" x2="300" y2="50" stroke={BORDER} strokeWidth="0.5" strokeDasharray="4,4" />
                <line x1="20" y1="80" x2="300" y2="80" stroke={BORDER} strokeWidth="0.5" />

                {/* Area Gradient Fill */}
                <defs>
                  <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={G} stopOpacity="0.4" />
                    <stop offset="100%" stopColor={G} stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                <path d={trendAreaPath} fill="url(#areaGrad)" />

                {/* Line Path */}
                <path d={trendLinePath} fill="none" stroke={G} strokeWidth="3" strokeLinecap="round" />

                {/* Interaction Node Dots */}
                {trendPoints.map((p, idx) => (
                  <circle key={idx} cx={p.x} cy={p.y} r="4" fill={G2} stroke={G} strokeWidth="1.5" />
                ))}

                {/* Node Scores */}
                {trendPoints.map((p, idx) => (
                  <text key={idx} x={p.x} y={p.y - 8} fill={TEXT} fontSize="9" fontWeight="700" textAnchor="middle" className="digit-mono">
                    {p.val}
                  </text>
                ))}
              </svg>
            </div>
          </div>

          {/* 3. HABIT ANALYTICS MATRIX */}
          <div className="premium-glow-card" style={{ padding: 24 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h3 style={{ fontSize: 15, fontWeight: 800, color: TEXT }}>⚡ Habit Analytics</h3>
              <span style={{ fontSize: 10, color: MUTED }}>Click to toggle today's log</span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {habits.length === 0 ? (
                <div style={{ padding: "10px 0", color: MUTED, fontSize: 12, textAlign: "center" }}>No active habits logged.</div>
              ) : (
                habits.map(h => {
                  const isDone = tracking.find(t => String(t.habit_id) === String(h.habit_id) && t.date === todayStr)?.completed;
                  const { rate, sparklineD } = getHabitStats(h);
                  return (
                    <div
                      key={h.habit_id}
                      onClick={() => handleToggleHabit(h.habit_id, todayStr)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "10px 14px",
                        background: SURFACE2,
                        borderRadius: 12,
                        border: `1px solid ${isDone ? G2 : BORDER}44`,
                        cursor: "pointer",
                        transition: "all 0.15s"
                      }}
                      onMouseEnter={e => e.currentTarget.style.border = `1px solid ${G2}88`}
                      onMouseLeave={e => e.currentTarget.style.border = `1px solid ${isDone ? G2 : BORDER}44`}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <span style={{ fontSize: 14 }}>{isDone ? "🟢" : "⚫"}</span>
                        <div>
                          <strong style={{ fontSize: 12, color: TEXT, textDecoration: isDone ? "line-through" : "none" }}>{h.habit_name}</strong>
                          <span style={{ fontSize: 9, color: MUTED, display: "block" }}>{h.category}</span>
                        </div>
                      </div>

                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        {/* Mini Sparkline */}
                        <svg width="60" height="18" style={{ pointerEvents: "none" }}>
                          <path d={sparklineD} fill="none" stroke={isDone ? G2 : G} strokeWidth="1.5" strokeLinecap="round" />
                        </svg>

                        <span style={{ fontSize: 11, fontWeight: 800, color: TEXT }} className="badge-mono">
                          {rate}%
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* 4. GOAL PROGRESS TIMELINE */}
          <div className="premium-glow-card" style={{ padding: 20 }}>
            <span style={{ fontSize: 10, color: MUTED, textTransform: "uppercase", fontWeight: 700 }}>Active Goals Progress</span>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 8 }}>
              <strong style={{ fontSize: 15, color: TEXT }}>Build Lean Muscle</strong>
              <span style={{ fontSize: 12, color: G2, fontWeight: 700 }} className="digit-mono">74% Done</span>
            </div>
            
            {/* Progress bar */}
            <div style={{ height: 6, background: SURFACE2, borderRadius: 3, overflow: "hidden", marginTop: 10 }}>
              <div style={{ height: "100%", width: "74%", background: G2 }} />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginTop: 12, borderTop: `1px solid ${BORDER}`, paddingTop: 10 }}>
              <div>
                <span style={{ fontSize: 9, color: MUTED, display: "block", textTransform: "uppercase" }}>Target Weight</span>
                <strong style={{ fontSize: 11, color: TEXT }} className="digit-mono">80.0 kg</strong>
              </div>
              <div>
                <span style={{ fontSize: 9, color: MUTED, display: "block", textTransform: "uppercase" }}>ETA Target</span>
                <strong style={{ fontSize: 11, color: TEXT }}>18 Days</strong>
              </div>
              <div>
                <span style={{ fontSize: 9, color: MUTED, display: "block", textTransform: "uppercase" }}>AI Confidence</span>
                <strong style={{ fontSize: 11, color: "#00E38C" }}>93%</strong>
              </div>
            </div>
          </div>

          {/* 5. STREAK PREDICTION */}
          <div className="premium-glow-card" style={{ padding: 18, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <span style={{ fontSize: 10, color: MUTED, textTransform: "uppercase", fontWeight: 700 }}>Streak Prediction</span>
              <strong style={{ fontSize: 15, color: TEXT, display: "block", marginTop: 4 }}>17 Day Current</strong>
              <span style={{ fontSize: 11, color: MUTED, display: "block", marginTop: 2 }}>
                🔮 <strong>82% Chance</strong> of hitting 30 Days
              </span>
            </div>
            <div style={{ background: `${G}15`, border: `1px solid ${G}33`, padding: "8px 12px", borderRadius: 10, fontSize: 11, color: TEXT }}>
              💡 Complete habits before <strong>6 PM</strong>.
            </div>
          </div>

          {/* 6. COMMUNITY RANKING */}
          <div className="premium-glow-card" style={{ padding: 20 }}>
            <h3 style={{ fontSize: 15, fontWeight: 800, color: TEXT, marginBottom: 12 }}>👥 Community Accountability</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                <span style={{ color: TEXT }}>🥇 Top Performer (Rohan)</span>
                <strong style={{ color: TEXT }}>97% Consistency</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                <span style={{ color: G2 }}>⚡ You (Ajay)</span>
                <strong style={{ color: G2 }}>92% Consistency</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                <span style={{ color: MUTED }}>👥 Group Average</span>
                <strong style={{ color: MUTED }}>71% Consistency</strong>
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", borderTop: `1px solid ${BORDER}`, paddingTop: 10, marginTop: 10, fontSize: 11, color: MUTED }}>
              <span>Percentile: <strong>Top 8%</strong></span>
              <span>Current Rank: <strong style={{ color: G }}>#4</strong></span>
            </div>
          </div>

          <ChallengesPanel challenges={challenges} onStartChallenge={startChallenge} onDeleteChallenge={deleteChallenge} />
        </div>
      </div>
      )}
    </div>
  );
}
