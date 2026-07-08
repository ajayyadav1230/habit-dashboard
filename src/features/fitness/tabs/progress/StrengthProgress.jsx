/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect } from "react";
import { useTheme } from "../../../../context/ThemeContext";
import Card from "../../../../components/common/Card";

export default function StrengthProgress() {
  const { SURFACE2, BORDER, TEXT, MUTED, G, G2 } = useTheme();
  const [exercisesList, setExercisesList] = useState([]);
  const [workoutVolumeLogs, setWorkoutVolumeLogs] = useState([]);

  useEffect(() => {
    const saved = localStorage.getItem("workouts_guest");
    if (saved) {
      try {
        const list = JSON.parse(saved);
        
        // 1. Calculate PRs & 1RMs
        const exMap = {};
        list.forEach(w => {
          if (w.exercises) {
            w.exercises.forEach(ex => {
              if (ex.sets) {
                ex.sets.forEach(set => {
                  const wt = Number(set.weight || 0);
                  const rp = Number(set.reps || 0);
                  
                  // Epley formula: 1RM = w * (1 + r / 30)
                  const est1RM = rp > 1 ? Math.round(wt * (1 + rp / 30)) : wt;
                  
                  if (!exMap[ex.name]) {
                    exMap[ex.name] = { maxWeight: 0, est1RM: 0, totalSetsCount: 0 };
                  }
                  
                  if (wt > exMap[ex.name].maxWeight) {
                    exMap[ex.name].maxWeight = wt;
                  }
                  if (est1RM > exMap[ex.name].est1RM) {
                    exMap[ex.name].est1RM = est1RM;
                  }
                  exMap[ex.name].totalSetsCount += 1;
                });
              }
            });
          }
        });

        const formattedExs = Object.keys(exMap).map(name => ({
          name,
          maxWeight: exMap[name].maxWeight,
          est1RM: exMap[name].est1RM,
          totalSets: exMap[name].totalSetsCount
        }));
        setExercisesList(formattedExs);

        // 2. Calculate volume logs over time
        const volumeList = list.map(w => {
          let totalVol = 0;
          if (w.exercises) {
            w.exercises.forEach(ex => {
              if (ex.sets) {
                ex.sets.forEach(s => {
                  totalVol += Number(s.weight || 0) * Number(s.reps || 0);
                });
              }
            });
          }
          return {
            id: w.id,
            name: w.name,
            date: w.date,
            volume: totalVol
          };
        });
        setWorkoutVolumeLogs(volumeList.slice(0, 8)); // Top 8 sessions
      } catch {
        // ignore
      }
    }
  }, []);

  const maxVolumeVal = workoutVolumeLogs.length > 0 ? Math.max(...workoutVolumeLogs.map(l => l.volume)) : 1000;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* KPI Overviews */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20 }}>
        {/* Estimated 1RM List */}
        <Card>
          <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 16 }}>💪 Estimated 1-Rep Max (1RM)</h3>
          {exercisesList.length === 0 ? (
            <p style={{ color: MUTED, fontSize: 13, textAlign: "center", padding: "20px 0" }}>Log exercises in the Logger to calculate 1RM profile.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {exercisesList.map((ex, idx) => (
                <div key={idx} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 14px", background: SURFACE2, borderRadius: 10 }}>
                  <div>
                    <strong style={{ fontSize: 13, color: TEXT }}>{ex.name}</strong>
                    <span style={{ fontSize: 11, color: MUTED, display: "block", marginTop: 2 }}>PR: {ex.maxWeight} kg</span>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 15, fontWeight: 800, color: G }}>{ex.est1RM} kg</div>
                    <span style={{ fontSize: 10, color: MUTED }}>Estimated 1RM</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Volume Overload Progression */}
        <Card>
          <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 16 }}>📈 Progressive Overload Volume</h3>
          {workoutVolumeLogs.length === 0 ? (
            <p style={{ color: MUTED, fontSize: 13, textAlign: "center", padding: "20px 0" }}>Completed workouts volume trends will show here.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {workoutVolumeLogs.map((log, idx) => {
                const volPct = Math.round((log.volume / maxVolumeVal) * 100);
                return (
                  <div key={idx} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                      <span style={{ color: TEXT }}>{log.name} <span style={{ color: MUTED, fontSize: 10 }}>({log.date})</span></span>
                      <strong style={{ color: G }}>{log.volume.toLocaleString()} kg</strong>
                    </div>
                    <div style={{ height: 8, background: SURFACE2, borderRadius: 4, overflow: "hidden", border: `1px solid ${BORDER}22` }}>
                      <div style={{ height: "100%", width: `${volPct}%`, background: `linear-gradient(90deg, ${G2}, ${G})`, borderRadius: 4 }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
