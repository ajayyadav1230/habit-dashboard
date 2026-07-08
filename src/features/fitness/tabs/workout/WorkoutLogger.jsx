/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect, useRef } from "react";
import { useTheme } from "../../../../context/ThemeContext";
import Card from "../../../../components/common/Card";
import Button from "../../../../components/common/Button";
import { EXERCISE_DATABASE } from "../library/exerciseData";
import ExerciseVisualizer from "../../components/ExerciseVisualizer";

export default function WorkoutLogger({ activeWorkout, onCompleteWorkout, onCancel }) {
  const { SURFACE2, BORDER, TEXT, MUTED, G, G2 } = useTheme();

  // Active workout structure
  const [workoutName, setWorkoutName] = useState(activeWorkout?.name || "Custom Workout");
  const [exercises, setExercises] = useState(() => {
    if (activeWorkout?.exercises) {
      return activeWorkout.exercises.map((ex, idx) => ({
        id: idx,
        name: ex.name,
        sets: Array.from({ length: ex.targetSets || 3 }, (_, sIdx) => ({
          id: sIdx,
          weight: "",
          reps: ex.targetReps || 10,
          completed: false
        }))
      }));
    }
    return [];
  });

  // Current active exercise index
  const [activeExIdx, setActiveExIdx] = useState(0);

  // Stopwatch timer
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const stopwatchRef = useRef(null);

  // Rest Timer State
  const [restSecondsLeft, setRestSecondsLeft] = useState(0);
  const restTimerRef = useRef(null);
  const [showRestTimer, setShowRestTimer] = useState(false);

  // PR Alerts
  const [prAlert, setPrAlert] = useState("");
  const [personalRecords, setPersonalRecords] = useState({});

  useEffect(() => {
    // Start workout stopwatch
    stopwatchRef.current = setInterval(() => {
      setElapsedSeconds(prev => prev + 1);
    }, 1000);

    // Load PRs
    const saved = localStorage.getItem("workouts_guest");
    if (saved) {
      try {
        const workoutsList = JSON.parse(saved);
        const prs = {};
        workoutsList.forEach(w => {
          if (w.exercises) {
            w.exercises.forEach(ex => {
              if (ex.sets) {
                ex.sets.forEach(set => {
                  const wt = Number(set.weight || 0);
                  if (wt > (prs[ex.name] || 0)) {
                    prs[ex.name] = wt;
                  }
                });
              }
            });
          }
        });
        setPersonalRecords(prs);
      } catch {
        // ignore
      }
    }

    return () => {
      if (stopwatchRef.current) clearInterval(stopwatchRef.current);
      if (restTimerRef.current) clearInterval(restTimerRef.current);
    };
  }, []);

  const startRestTimer = (duration = 90) => {
    if (restTimerRef.current) clearInterval(restTimerRef.current);
    setRestSecondsLeft(duration);
    setShowRestTimer(true);
    restTimerRef.current = setInterval(() => {
      setRestSecondsLeft(prev => {
        if (prev <= 1) {
          clearInterval(restTimerRef.current);
          setShowRestTimer(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleToggleSetComplete = (exId, setIdx) => {
    const next = exercises.map(ex => {
      if (ex.id === exId) {
        const updatedSets = ex.sets.map((set, sIdx) => {
          if (sIdx === setIdx) {
            const nextCompleted = !set.completed;
            
            // Trigger Rest Timer & PR detection on tick
            if (nextCompleted) {
              startRestTimer(90);
              const weightVal = Number(set.weight || 0);
              const previousBest = personalRecords[ex.name] || 0;
              if (weightVal > previousBest && weightVal > 0) {
                setPrAlert(`🔥 New Personal Record on ${ex.name}! ${weightVal} kg (Previous: ${previousBest || 0} kg)`);
                setPersonalRecords(prev => ({ ...prev, [ex.name]: weightVal }));
                setTimeout(() => setPrAlert(""), 5000);
              }
            }

            return { ...set, completed: nextCompleted };
          }
          return set;
        });
        return { ...ex, sets: updatedSets };
      }
      return ex;
    });
    setExercises(next);
  };

  const handleUpdateSetField = (exId, setIdx, field, value) => {
    const next = exercises.map(ex => {
      if (ex.id === exId) {
        const updatedSets = ex.sets.map((set, sIdx) => {
          if (sIdx === setIdx) {
            return { ...set, [field]: value };
          }
          return set;
        });
        return { ...ex, sets: updatedSets };
      }
      return ex;
    });
    setExercises(next);
  };

  const handleAddSet = (exId) => {
    const next = exercises.map(ex => {
      if (ex.id === exId) {
        const newSet = {
          id: ex.sets.length,
          weight: ex.sets[ex.sets.length - 1]?.weight || "",
          reps: ex.sets[ex.sets.length - 1]?.reps || 10,
          completed: false
        };
        return { ...ex, sets: [...ex.sets, newSet] };
      }
      return ex;
    });
    setExercises(next);
  };

  const handleAddCustomExercise = (name) => {
    if (!name.trim()) return;
    const newEx = {
      id: exercises.length,
      name,
      sets: [
        { id: 0, weight: "", reps: 10, completed: false }
      ]
    };
    setExercises([...exercises, newEx]);
  };

  const [customExInput, setCustomExInput] = useState("");

  const handleFinishWorkout = () => {
    // Calculate total stats
    const finishedExercises = exercises.filter(ex => ex.sets.some(s => s.completed));
    if (finishedExercises.length === 0) {
      alert("Please log at least one completed set before finishing!");
      return;
    }

    const payload = {
      id: Date.now(),
      name: workoutName,
      durationMinutes: Math.round(elapsedSeconds / 60),
      exercises: finishedExercises.map(ex => ({
        name: ex.name,
        sets: ex.sets.filter(s => s.completed).map(s => ({
          weight: Number(s.weight || 0),
          reps: Number(s.reps || 0)
        }))
      })),
      date: new Date().toLocaleDateString()
    };

    onCompleteWorkout(payload);
  };

  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const currentExercise = exercises[activeExIdx];
  const fullExerciseDetails = currentExercise
    ? EXERCISE_DATABASE.find(ex => ex.name.toLowerCase() === currentExercise.name.toLowerCase())
    : null;

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 24 }}>
      {/* Logger Active Workout Panel */}
      <Card style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <span style={{ fontSize: 11, color: G, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase" }}>Active Logging Session</span>
            <input
              value={workoutName}
              onChange={(e) => setWorkoutName(e.target.value)}
              style={{ fontSize: 20, fontWeight: 900, color: TEXT, background: "transparent", border: "none", borderBottom: `1px solid ${BORDER}22`, outline: "none", marginTop: 4, width: "100%" }}
            />
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 18, fontFamily: "monospace", color: TEXT, fontWeight: "bold" }}>⏱️ {formatTimer(elapsedSeconds)}</div>
            <span style={{ fontSize: 11, color: MUTED }}>Elapsed time</span>
          </div>
        </div>

        {prAlert && (
          <div style={{ background: `${G}15`, border: `1px solid ${G}`, color: TEXT, padding: "10px 14px", borderRadius: 10, fontSize: 12, fontWeight: 700 }}>
            {prAlert}
          </div>
        )}

        {currentExercise ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: `1px solid ${BORDER}33`, paddingBottom: 10 }}>
              <h3 style={{ fontSize: 16, fontWeight: 800, color: G }}>{currentExercise.name}</h3>
              <span style={{ fontSize: 12, color: MUTED }}>Best PR: {personalRecords[currentExercise.name] ? `${personalRecords[currentExercise.name]} kg` : "None"}</span>
            </div>

            {/* Set Tracker Table */}
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ textAlign: "left", fontSize: 11, color: MUTED, borderBottom: `1px solid ${BORDER}33` }}>
                  <th style={{ padding: "8px 4px" }}>SET</th>
                  <th style={{ padding: "8px 4px" }}>WEIGHT (KG)</th>
                  <th style={{ padding: "8px 4px" }}>REPS</th>
                  <th style={{ padding: "8px 4px", textAlign: "right" }}>DONE</th>
                </tr>
              </thead>
              <tbody>
                {currentExercise.sets.map((set, idx) => (
                  <tr key={idx} style={{ borderBottom: `1px solid ${BORDER}11`, background: set.completed ? `${G}04` : "transparent" }}>
                    <td style={{ padding: "8px 4px", fontWeight: 700, fontSize: 13, color: TEXT }}>{idx + 1}</td>
                    <td style={{ padding: "8px 4px" }}>
                      <input
                        type="number"
                        placeholder="--"
                        value={set.weight}
                        onChange={(e) => handleUpdateSetField(currentExercise.id, idx, "weight", e.target.value)}
                        style={{ width: "80px", padding: "6px 10px", borderRadius: 8, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT }}
                      />
                    </td>
                    <td style={{ padding: "8px 4px" }}>
                      <input
                        type="number"
                        placeholder="--"
                        value={set.reps}
                        onChange={(e) => handleUpdateSetField(currentExercise.id, idx, "reps", e.target.value)}
                        style={{ width: "80px", padding: "6px 10px", borderRadius: 8, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT }}
                      />
                    </td>
                    <td style={{ padding: "8px 4px", textAlign: "right" }}>
                      <button
                        onClick={() => handleToggleSetComplete(currentExercise.id, idx)}
                        style={{
                          padding: "6px 12px",
                          borderRadius: 8,
                          border: "none",
                          background: set.completed ? G : SURFACE2,
                          color: set.completed ? "#000" : MUTED,
                          fontWeight: 700,
                          fontSize: 11,
                          cursor: "pointer"
                        }}
                      >
                        {set.completed ? "✓" : "Log"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div style={{ display: "flex", gap: 10 }}>
              <Button onClick={() => handleAddSet(currentExercise.id)} variant="outline" style={{ flex: 1 }}>+ Add Set</Button>
            </div>
          </div>
        ) : (
          <p style={{ color: MUTED, fontSize: 13, textAlign: "center", padding: "30px 0" }}>Add exercises or select a workout planner template to begin.</p>
        )}

        {/* Dynamic Exercise selector / Search in Logger */}
        <div style={{ display: "flex", gap: 10, borderTop: `1px solid ${BORDER}33`, paddingTop: 16 }}>
          <input
            placeholder="Add custom exercise..."
            value={customExInput}
            onChange={(e) => setCustomExInput(e.target.value)}
            style={{ flex: 1, padding: "8px 12px", borderRadius: 8, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT, fontSize: 12 }}
          />
          <Button onClick={() => {
            handleAddCustomExercise(customExInput);
            setCustomExInput("");
          }} variant="outline" style={{ padding: "8px 14px", fontSize: 12 }}>Add</Button>
        </div>

        <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
          <Button onClick={handleFinishWorkout} style={{ flex: 1, background: `linear-gradient(135deg, ${G}, ${G2})`, color: "#000" }}>Complete Workout</Button>
          <Button onClick={onCancel} variant="outline">Cancel Session</Button>
        </div>
      </Card>

      {/* Exercises Sidebar & Rest Timer */}
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        {showRestTimer && (
          <Card style={{ background: `${G}11`, border: `1px solid ${G}33`, textAlign: "center" }}>
            <span style={{ fontSize: 11, color: G, fontWeight: 700, textTransform: "uppercase" }}>⏳ Auto Rest Timer Active</span>
            <h2 style={{ fontSize: 32, fontWeight: 900, color: TEXT, marginTop: 6 }}>{formatTimer(restSecondsLeft)}</h2>
            <button onClick={() => setShowRestTimer(false)} style={{ background: "none", border: "none", color: MUTED, fontSize: 11, cursor: "pointer", textDecoration: "underline", marginTop: 4 }}>Skip Rest</button>
          </Card>
        )}

        {fullExerciseDetails && (
          <Card style={{ padding: 16, display: "flex", flexDirection: "column", gap: 12 }}>
            <h3 style={{ fontSize: 14, fontWeight: 800, margin: 0 }}>🏃 Live Form Guide: {fullExerciseDetails.name}</h3>
            <ExerciseVisualizer exercise={fullExerciseDetails} />
          </Card>
        )}

        <Card>
          <h3 style={{ fontSize: 15, fontWeight: 800, marginBottom: 14 }}>Workout Progression</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {exercises.map((ex, idx) => {
              const active = idx === activeExIdx;
              const doneSets = ex.sets.filter(s => s.completed).length;
              return (
                <div
                  key={ex.id}
                  onClick={() => setActiveExIdx(idx)}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "12px 14px",
                    borderRadius: 12,
                    background: active ? `${G}0c` : SURFACE2,
                    border: `1px solid ${active ? G : BORDER}`,
                    cursor: "pointer"
                  }}
                >
                  <div>
                    <strong style={{ fontSize: 13, color: active ? G : TEXT }}>{ex.name}</strong>
                    <span style={{ fontSize: 11, color: MUTED, display: "block", marginTop: 2 }}>{doneSets} / {ex.sets.length} sets logged</span>
                  </div>
                  {doneSets === ex.sets.length && (
                    <span style={{ fontSize: 14 }}>✅</span>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}
