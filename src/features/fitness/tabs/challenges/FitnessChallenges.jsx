import { useState, useEffect } from "react";
import { useTheme } from "../../../../context/ThemeContext";
import Card from "../../../../components/common/Card";
import Button from "../../../../components/common/Button";
import { useUser } from "../../../../context/UserContext";
import { useAuth } from "../../../../context/AuthContext";
import { fitnessService } from "../../../../services/fitnessService";
import { userService } from "../../../../services/userService";

const CHALLENGES_LIST = [
  {
    id: "pushup-30",
    name: "30 Day Pushup Challenge",
    desc: "Complete 3 workouts containing pushup movements.",
    target: 3,
    xp: 500,
    badge: "🏆 Iron Beginner",
    check: (workouts) => {
      const count = workouts.filter(w => 
        w.exercises?.some(ex => ex.name.toLowerCase().includes("pushup") || ex.name.toLowerCase().includes("press"))
      ).length;
      return Math.min(3, count);
    }
  },
  {
    id: "gym-streak-7",
    name: "Consistency King",
    desc: "Complete 7 workout sessions.",
    target: 7,
    xp: 1000,
    badge: "🔥 Consistency King",
    check: (workouts) => {
      return Math.min(7, workouts.length);
    }
  },
  {
    id: "heavy-lift",
    name: "Heavy Lifter",
    desc: "Log an exercise set with a weight of 80 kg or more.",
    target: 1,
    xp: 400,
    badge: "💪 Strength Builder",
    check: (workouts) => {
      const liftedHeavy = workouts.some(w =>
        w.exercises?.some(ex => ex.sets?.some(s => Number(s.weight || 0) >= 80))
      );
      return liftedHeavy ? 1 : 0;
    }
  }
];

/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable react-hooks/exhaustive-deps */
export default function FitnessChallenges() {
  const { SURFACE2, BORDER, TEXT, MUTED, G } = useTheme();
  const { awardXp, triggerToast } = useUser();
  const { user } = useAuth();
  const userId = user?.id;

  const [workouts, setWorkouts] = useState([]);
  const [claimedList, setClaimedList] = useState([]);

  useEffect(() => {
    if (userId) {
      // Load workouts from Supabase to verify progress
      fitnessService.getWorkouts(userId)
        .then(data => {
          setWorkouts(data);
        })
        .catch(err => {
          console.error("Error loading workouts in challenges:", err);
          const saved = localStorage.getItem(`workouts_${userId}`);
          if (saved) {
            try { setWorkouts(JSON.parse(saved)); } catch { /* ignore */ }
          }
        });

      // Load claimed challenges from Supabase
      userService.getClaimedChallenges(userId)
        .then(list => {
          setClaimedList(list);
          localStorage.setItem(`claimed_challenges_${userId}`, JSON.stringify(list));
        })
        .catch(err => {
          console.error("Error loading claimed challenges:", err);
          const saved = localStorage.getItem(`claimed_challenges_${userId}`);
          if (saved) {
            try { setClaimedList(JSON.parse(saved)); } catch { /* ignore */ }
          }
        });
    } else {
      const savedWorkouts = localStorage.getItem("workouts_guest");
      if (savedWorkouts) {
        try {
          setWorkouts(JSON.parse(savedWorkouts));
        } catch {
          // ignore
        }
      }

      const savedClaimed = localStorage.getItem("claimed_fitness_challenges");
      if (savedClaimed) {
        try {
          setClaimedList(JSON.parse(savedClaimed));
        } catch {
          // ignore
        }
      }
    }
  }, [userId]);

  const handleClaim = (ch) => {
    if (claimedList.includes(ch.id)) return;

    const next = [...claimedList, ch.id];
    setClaimedList(next);

    if (userId) {
      userService.claimChallenge(userId, ch.id)
        .then(() => {
          localStorage.setItem(`claimed_challenges_${userId}`, JSON.stringify(next));
        })
        .catch(err => {
          console.error("Error saving claimed challenge:", err);
          localStorage.setItem(`claimed_challenges_${userId}`, JSON.stringify(next));
        });
    } else {
      localStorage.setItem("claimed_fitness_challenges", JSON.stringify(next));
    }

    awardXp(ch.xp, `Challenge: ${ch.name}`);
    triggerToast(`🎉 Challenge Claimed! +${ch.xp} XP & Badge unlocked: "${ch.badge}"`);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ background: SURFACE2, padding: "16px 20px", borderRadius: 16, border: `1px solid ${BORDER}22` }}>
        <h3 style={{ fontSize: 15, fontWeight: 800, color: TEXT }}>🏆 Fitness Challenges & Milestones</h3>
        <p style={{ fontSize: 12, color: MUTED, marginTop: 4 }}>Complete workouts to achieve milestones, unlock legendary badges, and earn massive XP!</p>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {CHALLENGES_LIST.map(ch => {
          const progress = ch.check(workouts);
          const completed = progress >= ch.target;
          const claimed = claimedList.includes(ch.id);

          return (
            <Card key={ch.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 14 }}>
              <div style={{ flex: 1, minWidth: "240px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <strong style={{ fontSize: 15, color: TEXT }}>{ch.name}</strong>
                  <span style={{ fontSize: 11, color: G, background: `${G}15`, padding: "2px 8px", borderRadius: 6, fontWeight: 700 }}>+{ch.xp} XP</span>
                </div>
                <p style={{ fontSize: 12, color: MUTED, marginTop: 4, lineHeight: 1.4 }}>{ch.desc}</p>
                
                {/* Progress bar */}
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 12 }}>
                  <div style={{ flex: 1, height: 6, background: SURFACE2, borderRadius: 3, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${(progress / ch.target) * 100}%`, background: G, borderRadius: 3 }} />
                  </div>
                  <span style={{ fontSize: 11, color: MUTED, fontWeight: 700 }}>{progress} / {ch.target}</span>
                </div>
              </div>

              <div>
                {claimed ? (
                  <span style={{ fontSize: 12, color: MUTED, fontWeight: 700 }}>🏆 Badge Claimed ({ch.badge})</span>
                ) : completed ? (
                  <Button onClick={() => handleClaim(ch)}>Claim Reward & Badge</Button>
                ) : (
                  <span style={{ fontSize: 12, color: MUTED }}>Locked</span>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
