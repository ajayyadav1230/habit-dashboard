/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect } from "react";
import { useTheme } from "../../../../context/ThemeContext";
import Card from "../../../../components/common/Card";
import Button from "../../../../components/common/Button";
import { useUser } from "../../../../context/UserContext";
import { useAuth } from "../../../../context/AuthContext";
import { userService } from "../../../../services/userService";

export default function RecoveryScore() {
  const { SURFACE2, TEXT, MUTED, G } = useTheme();
  const { awardXp, triggerToast } = useUser();
  const { user } = useAuth();

  const [sleep, setSleep] = useState(7); // 4 to 12 hours
  const [water, setWater] = useState(8); // 2 to 16 cups
  const [intensity, setIntensity] = useState(5); // 1 to 10
  const [stress, setStress] = useState(3); // 1 to 10

  const [recoveryScore, setRecoveryScore] = useState(80);
  const [isLoggedToday, setIsLoggedToday] = useState(false);

  const calculateScore = () => {
    // Basic heuristics:
    // Sleep: max points at 8.5h
    const sleepDiff = Math.abs(sleep - 8.5);
    const sleepScore = Math.max(0, 40 - sleepDiff * 10); // 40 max points

    // Water: max points at 12 cups
    const waterScore = Math.min(25, (water / 12) * 25); // 25 max points

    // Workout intensity: max points at low-moderate stress, drops points at high load
    const loadScore = Math.max(0, 20 - Math.max(0, intensity - 6) * 3); // 20 max points

    // Stress: higher stress drops score
    const stressScore = Math.max(0, 15 - stress * 1.5); // 15 max points

    const score = Math.min(100, Math.round(sleepScore + waterScore + loadScore + stressScore));
    setRecoveryScore(score);
  };

  useEffect(() => {
    calculateScore();
  }, [sleep, water, intensity, stress]);

  useEffect(() => {
    const todayStr = new Date().toLocaleDateString();
    if (user) {
      userService.getRecoveryLogs(user.id)
        .then(logs => {
          const todayLog = logs.find(l => l.date === todayStr);
          if (todayLog) {
            setIsLoggedToday(true);
            setRecoveryScore(todayLog.score);
            localStorage.setItem(`recovery_logged_today_${user.id}`, JSON.stringify(todayLog));
          }
        })
        .catch(err => {
          console.error("Error loading recovery score from Supabase:", err);
          const saved = localStorage.getItem(`recovery_logged_today_${user.id}`);
          if (saved) {
            const parsed = JSON.parse(saved);
            if (parsed.date === todayStr) {
              setIsLoggedToday(true);
              setRecoveryScore(parsed.score);
            }
          }
        });
    } else {
      const saved = localStorage.getItem("recovery_logged_today_guest");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.date === todayStr) {
          setIsLoggedToday(true);
          setRecoveryScore(parsed.score);
        }
      }
    }
  }, [user]);

  const handleLogRecovery = () => {
    const data = {
      date: new Date().toLocaleDateString(),
      score: recoveryScore
    };

    if (user) {
      userService.logRecovery(user.id, data)
        .then(() => {
          setIsLoggedToday(true);
          localStorage.setItem(`recovery_logged_today_${user.id}`, JSON.stringify(data));
        })
        .catch(err => {
          console.error("Error logging recovery score to Supabase:", err);
          localStorage.setItem(`recovery_logged_today_${user.id}`, JSON.stringify(data));
          setIsLoggedToday(true);
        });
    } else {
      localStorage.setItem("recovery_logged_today_guest", JSON.stringify(data));
      setIsLoggedToday(true);
    }

    awardXp(15, "Logged Recovery Profile");
    triggerToast("❤️ Recovery registered successfully! +15 XP");
  };

  const getCoachingText = () => {
    if (recoveryScore > 84) {
      return "Your body is highly recovered and primed for hard progression. Perfect day for heavy compound lifts or high-intensity sprints.";
    } else if (recoveryScore > 59) {
      return "Moderate readiness level. You can execute standard training volumes, but keep recovery pacing steady and respect strain markers.";
    } else {
      return "Recovery level is critical. Your nervous system needs rest. We highly recommend active recovery, mobility drills, or complete rest today.";
    }
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 24 }}>
      {/* Visual recovery gauge card */}
      <Card style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
        <span style={{ fontSize: 11, color: G, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase" }}>Readiness Score</span>
        
        {/* Ring indicator */}
        <div style={{
          width: 150,
          height: 150,
          borderRadius: "50%",
          border: `10px solid ${SURFACE2}`,
          borderTopColor: recoveryScore > 79 ? G : recoveryScore > 49 ? "#ffd166" : "#ef4444",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          transform: "rotate(45deg)"
        }}>
          <div style={{
            transform: "rotate(-45deg)",
            fontSize: 36,
            fontWeight: 900,
            color: TEXT
          }}>
            {recoveryScore}%
          </div>
        </div>

        <div style={{ textAlign: "center", maxWidth: 320 }}>
          <h4 style={{ fontSize: 14, fontWeight: 800, color: recoveryScore > 79 ? G : recoveryScore > 49 ? "#ffd166" : "#ef4444", marginBottom: 6 }}>
            {recoveryScore > 79 ? "READY TO TRAIN" : recoveryScore > 49 ? "CAUTION / MODERATE" : "REST & RECOVER"}
          </h4>
          <p style={{ fontSize: 12, color: MUTED, lineHeight: 1.5 }}>
            {getCoachingText()}
          </p>
        </div>

        {!isLoggedToday ? (
          <Button onClick={handleLogRecovery} style={{ width: "100%", marginTop: 10 }}>Register Daily Readiness</Button>
        ) : (
          <span style={{ fontSize: 12, color: MUTED, marginTop: 10 }}>✓ Today's recovery profile registered</span>
        )}
      </Card>

      {/* Sliders Form Card */}
      <Card>
        <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 16 }}>Recovery Sliders</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {/* Sleep Hours Slider */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 8 }}>
              <span>Sleep Hours</span>
              <strong style={{ color: G }}>{sleep} hours</strong>
            </div>
            <input
              type="range"
              min="4"
              max="12"
              step="0.5"
              value={sleep}
              onChange={(e) => setSleep(parseFloat(e.target.value))}
              style={{ width: "100%", accentColor: G }}
            />
          </div>

          {/* Hydration Slider */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 8 }}>
              <span>Hydration level</span>
              <strong style={{ color: "#38bdf8" }}>{water} cups ({(water * 0.25).toFixed(2)}L)</strong>
            </div>
            <input
              type="range"
              min="2"
              max="16"
              step="1"
              value={water}
              onChange={(e) => setWater(parseInt(e.target.value))}
              style={{ width: "100%", accentColor: "#38bdf8" }}
            />
          </div>

          {/* Workout Intensity Slider */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 8 }}>
              <span>Training Workload</span>
              <strong style={{ color: "#ffd166" }}>Intensity Level {intensity}</strong>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              step="1"
              value={intensity}
              onChange={(e) => setIntensity(parseInt(e.target.value))}
              style={{ width: "100%", accentColor: "#ffd166" }}
            />
          </div>

          {/* Stress Slider */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 8 }}>
              <span>Mental Stress</span>
              <strong style={{ color: "#ef4444" }}>Stress Level {stress}</strong>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              step="1"
              value={stress}
              onChange={(e) => setStress(parseInt(e.target.value))}
              style={{ width: "100%", accentColor: "#ef4444" }}
            />
          </div>
        </div>
      </Card>
    </div>
  );
}
