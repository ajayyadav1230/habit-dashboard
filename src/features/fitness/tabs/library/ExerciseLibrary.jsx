/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect } from "react";
import { useTheme } from "../../../../context/ThemeContext";
import Card from "../../../../components/common/Card";
import { EXERCISE_DATABASE } from "./exerciseData";
import ExerciseVisualizer from "../../components/ExerciseVisualizer";
import { fitnessService } from "../../../../services/fitnessService";

const CATEGORIES = ["All", "Chest", "Back", "Legs", "Shoulders", "Arms", "Core", "Cardio"];

export default function ExerciseLibrary() {
  const { SURFACE, BORDER, TEXT, MUTED, G, SURFACE2 } = useTheme();
  const [exercises, setExercises] = useState(EXERCISE_DATABASE);
  const [activeCategory, setActiveCategory] = useState("All");
  const [activeLocation, setActiveLocation] = useState("All"); // All | Home | Gym
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedExercise, setSelectedExercise] = useState(null);
  const [personalRecords, setPersonalRecords] = useState({});

  useEffect(() => {
    const loadExercises = async () => {
      try {
        const data = await fitnessService.getExercises();
        setExercises(data);
      } catch (err) {
        console.warn("Failed to load exercises:", err);
      }
    };
    loadExercises();
  }, []);

  useEffect(() => {
    // Load PRs from local workouts
    const saved = localStorage.getItem("workouts_guest");
    if (saved) {
      try {
        const workoutsList = JSON.parse(saved);
        const prs = {};
        workoutsList.forEach(w => {
          if (w.exercises) {
            w.exercises.forEach(ex => {
              if (ex.exercises_name) {
                // handle database format
                const wt = Number(ex.weight || 0);
                if (wt > (prs[ex.exercises_name] || 0)) {
                  prs[ex.exercises_name] = wt;
                }
              }
              if (ex.name) {
                // handle local format
                if (ex.sets) {
                  ex.sets.forEach(set => {
                    const wt = Number(set.weight || 0);
                    if (wt > (prs[ex.name] || 0)) {
                      prs[ex.name] = wt;
                    }
                  });
                }
              }
            });
          }
        });
        setPersonalRecords(prs);
      } catch {
        // ignore
      }
    }
  }, []);

  const filteredExercises = exercises.filter(ex => {
    const matchesCategory = activeCategory === "All" || ex.muscle === activeCategory;
    
    let matchesLocation = true;
    if (activeLocation === "Home") {
      matchesLocation = ex.location.includes("Home");
    } else if (activeLocation === "Gym") {
      matchesLocation = ex.location.includes("Gym");
    }

    const matchesSearch = ex.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          ex.equipment.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          ex.muscle.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesLocation && matchesSearch;
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Filters Section */}
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {/* Search Input & Location Toggle */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 14, alignItems: "center" }}>
          <input
            type="text"
            placeholder="🔍 Search exercises, equipment, muscles..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              flex: 1,
              minWidth: "260px",
              padding: "12px 18px",
              borderRadius: 12,
              border: `1px solid ${BORDER}`,
              background: SURFACE,
              color: TEXT,
              fontSize: 13,
              outline: "none"
            }}
          />
          
          {/* Location Filters */}
          <div style={{ display: "flex", gap: 4, background: SURFACE2, padding: 4, borderRadius: 10, border: `1px solid ${BORDER}` }}>
            {["All", "Home", "Gym"].map(loc => (
              <button
                key={loc}
                onClick={() => setActiveLocation(loc)}
                style={{
                  padding: "6px 14px",
                  borderRadius: 8,
                  background: activeLocation === loc ? G : "transparent",
                  color: activeLocation === loc ? "#000" : MUTED,
                  fontWeight: 800,
                  fontSize: 12,
                  cursor: "pointer",
                  border: "none",
                  transition: "all 0.2s ease"
                }}
              >
                {loc === "All" ? "📍 All Locations" : loc === "Home" ? "🏡 Home" : "🏋️ Gym"}
              </button>
            ))}
          </div>
        </div>

        {/* Category Filters */}
        <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4 }}>
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              style={{
                padding: "8px 16px",
                borderRadius: 8,
                background: activeCategory === cat ? `${G}15` : SURFACE,
                color: activeCategory === cat ? G : MUTED,
                fontWeight: 700,
                fontSize: 12,
                cursor: "pointer",
                border: `1px solid ${activeCategory === cat ? G : BORDER}`,
                whiteSpace: "nowrap"
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid List */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 20 }}>
        {filteredExercises.map(ex => {
          const pr = personalRecords[ex.name] || null;
          return (
            <Card key={ex.name} style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", minHeight: 190 }}>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: 8 }}>
                  <h3 style={{ fontSize: 16, fontWeight: 800, color: TEXT }}>{ex.name}</h3>
                  <span style={{
                    fontSize: 10,
                    fontWeight: 700,
                    background: ex.difficulty === "Advanced" ? "#ef444415" : ex.difficulty === "Intermediate" ? "#ffd16615" : `${G}15`,
                    color: ex.difficulty === "Advanced" ? "#ef4444" : ex.difficulty === "Intermediate" ? "#ffd166" : G,
                    padding: "3px 8px",
                    borderRadius: 6
                  }}>
                    {ex.difficulty}
                  </span>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 10, fontSize: 11, color: MUTED, marginBottom: 12 }}>
                  <span>🎯 {ex.muscle}</span>
                  <span>⚙️ {ex.equipment}</span>
                  <span>📍 {ex.location === "Home/Gym" ? "Home & Gym" : ex.location}</span>
                </div>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: `1px solid ${BORDER}22`, paddingTop: 12 }}>
                <span style={{ fontSize: 11, color: MUTED }}>
                  PR: <strong style={{ color: pr ? G : TEXT }}>{pr ? `${pr} kg` : "None"}</strong>
                </span>
                <button
                  onClick={() => setSelectedExercise(ex)}
                  style={{
                    background: "transparent",
                    border: `1px solid ${BORDER}`,
                    color: TEXT,
                    borderRadius: 8,
                    padding: "6px 12px",
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: "pointer"
                  }}
                >
                  Instructions
                </button>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Details Modal */}
      {selectedExercise && (
        <div style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0,0,0,0.8)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 1000,
          padding: 16
        }} onClick={() => setSelectedExercise(null)}>
          <div style={{
            background: SURFACE,
            border: `1px solid ${BORDER}`,
            borderRadius: 20,
            padding: 24,
            maxWidth: 680,
            width: "100%",
            boxShadow: "0 20px 40px rgba(0,0,0,0.4)"
          }} onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h2 style={{ fontSize: 20, fontWeight: 900, color: TEXT }}>{selectedExercise.name}</h2>
              <button onClick={() => setSelectedExercise(null)} style={{ background: "none", border: "none", color: MUTED, fontSize: 20, cursor: "pointer" }}>✕</button>
            </div>
            
            <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
              <div style={{ background: SURFACE2, padding: "8px 14px", borderRadius: 10 }}>
                <div style={{ fontSize: 10, color: MUTED, textTransform: "uppercase" }}>Muscle</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: TEXT }}>{selectedExercise.muscle}</div>
              </div>
              <div style={{ background: SURFACE2, padding: "8px 14px", borderRadius: 10 }}>
                <div style={{ fontSize: 10, color: MUTED, textTransform: "uppercase" }}>Equipment</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: TEXT }}>{selectedExercise.equipment}</div>
              </div>
              <div style={{ background: SURFACE2, padding: "8px 14px", borderRadius: 10 }}>
                <div style={{ fontSize: 10, color: MUTED, textTransform: "uppercase" }}>Difficulty</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: selectedExercise.difficulty === "Advanced" ? "#ef4444" : selectedExercise.difficulty === "Intermediate" ? "#ffd166" : G }}>{selectedExercise.difficulty}</div>
              </div>
            </div>

            <div style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 20,
              alignItems: "stretch"
            }}>
              {/* Left Column: Visualizer & Cues */}
              <div style={{ flex: "1 1 280px", minWidth: 280, display: "flex", flexDirection: "column", gap: 12 }}>
                <ExerciseVisualizer exercise={selectedExercise} />
                
                {/* Do's & Don'ts */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, background: SURFACE2, padding: 12, borderRadius: 12, border: `1px solid ${BORDER}22` }}>
                  <div>
                    <h5 style={{ color: G, fontSize: 11, fontWeight: 800, marginBottom: 4, display: "flex", alignItems: "center", gap: 3 }}>✓ DO</h5>
                    <ul style={{ paddingLeft: 12, margin: 0, fontSize: 10, color: TEXT, display: "flex", flexDirection: "column", gap: 3 }}>
                      {selectedExercise.dos?.map((item, idx) => (
                        <li key={idx} style={{ lineHeight: 1.3 }}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h5 style={{ color: "#ef4444", fontSize: 11, fontWeight: 800, marginBottom: 4, display: "flex", alignItems: "center", gap: 3 }}>⚠️ AVOID</h5>
                    <ul style={{ paddingLeft: 12, margin: 0, fontSize: 10, color: TEXT, display: "flex", flexDirection: "column", gap: 3 }}>
                      {selectedExercise.donts?.map((item, idx) => (
                        <li key={idx} style={{ lineHeight: 1.3 }}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Right Column: Instructions */}
              <div style={{ flex: "1 1 280px", minWidth: 280, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                <div>
                  <h4 style={{ fontSize: 12, fontWeight: 800, textTransform: "uppercase", color: MUTED, marginBottom: 10 }}>Step-by-Step Guide:</h4>
                  <ol style={{ paddingLeft: 16, display: "flex", flexDirection: "column", gap: 8, margin: 0 }}>
                    {selectedExercise.instructions.map((inst, idx) => (
                      <li key={idx} style={{ fontSize: 13, color: TEXT, lineHeight: 1.4 }}>{inst}</li>
                    ))}
                  </ol>
                </div>

                <button
                  onClick={() => setSelectedExercise(null)}
                  style={{
                    width: "100%",
                    marginTop: 20,
                    padding: 12,
                    borderRadius: 10,
                    border: "none",
                    background: G,
                    color: "#000",
                    fontWeight: 700,
                    cursor: "pointer",
                    transition: "opacity 0.2s"
                  }}
                >
                  Got it, close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
