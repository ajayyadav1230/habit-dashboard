import { useState } from "react";
import { useTheme } from "../../../../context/ThemeContext";
import Card from "../../../../components/common/Card";
import Button from "../../../../components/common/Button";

export default function WeightTracker({ weightLogs = [], onLogWeight }) {
  const { SURFACE2, BORDER, TEXT, MUTED, G } = useTheme();
  const [weightInput, setWeightInput] = useState("");
  const [bodyFatInput, setBodyFatInput] = useState("");

  const startWeight = weightLogs[weightLogs.length - 1]?.weight || 75;
  const currentWeight = weightLogs[0]?.weight || startWeight;
  const targetWeight = 70; // Mock Goal

  const diffGoal = Math.abs(startWeight - targetWeight);
  const diffCurrent = Math.abs(currentWeight - targetWeight);
  const progressPct = diffGoal > 0 ? Math.min(100, Math.round(((diffGoal - diffCurrent) / diffGoal) * 100)) : 0;

  const handleAddWeight = () => {
    if (!weightInput) return;
    const wt = parseFloat(weightInput);
    const bf = bodyFatInput ? parseFloat(bodyFatInput) : null;
    onLogWeight(wt, bf);
    setWeightInput("");
    setBodyFatInput("");
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 24 }}>
      {/* Target Progress Bar */}
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <Card>
          <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 14 }}>Transformation Journey</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginBottom: 18 }}>
            <div style={{ background: SURFACE2, padding: 12, borderRadius: 10 }}>
              <div style={{ fontSize: 10, color: MUTED, textTransform: "uppercase" }}>Start</div>
              <strong style={{ fontSize: 16, color: TEXT }}>{startWeight} kg</strong>
            </div>
            <div style={{ background: SURFACE2, padding: 12, borderRadius: 10 }}>
              <div style={{ fontSize: 10, color: MUTED, textTransform: "uppercase" }}>Current</div>
              <strong style={{ fontSize: 16, color: G }}>{currentWeight} kg</strong>
            </div>
            <div style={{ background: SURFACE2, padding: 12, borderRadius: 10 }}>
              <div style={{ fontSize: 10, color: MUTED, textTransform: "uppercase" }}>Goal</div>
              <strong style={{ fontSize: 16, color: "#a78bfa" }}>{targetWeight} kg</strong>
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: MUTED, marginBottom: 8 }}>
            <span>Target Progress</span>
            <span>{progressPct}% Completed</span>
          </div>
          <div style={{ height: 10, background: SURFACE2, borderRadius: 5, overflow: "hidden", border: `1px solid ${BORDER}` }}>
            <div style={{ height: "100%", width: `${progressPct}%`, background: G, borderRadius: 5 }} />
          </div>
        </Card>

        {/* Weight logs List */}
        <Card>
          <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 14 }}>Log Weight History</h3>
          {weightLogs.length === 0 ? (
            <p style={{ color: MUTED, fontSize: 13, textAlign: "center", padding: "20px 0" }}>No weights logged yet.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {weightLogs.map(wl => (
                <div key={wl.id} style={{ display: "flex", justifyContent: "space-between", padding: "10px 14px", background: SURFACE2, borderRadius: 10 }}>
                  <div>
                    <span style={{ fontSize: 13, color: TEXT }}>{wl.date}</span>
                    {wl.bodyFat && (
                      <span style={{ fontSize: 11, color: MUTED, display: "block", marginTop: 2 }}>Body Fat: {wl.bodyFat}%</span>
                    )}
                  </div>
                  <strong style={{ fontSize: 14, color: G }}>{wl.weight} kg</strong>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Log Form */}
      <Card style={{ height: "fit-content" }}>
        <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 16 }}>Log Daily Weight</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <label style={{ fontSize: 11, color: MUTED, display: "block", marginBottom: 6 }}>Current Weight (kg)</label>
            <input
              type="number"
              placeholder="e.g. 74.2"
              value={weightInput}
              onChange={(e) => setWeightInput(e.target.value)}
              style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT }}
            />
          </div>
          <div>
            <label style={{ fontSize: 11, color: MUTED, display: "block", marginBottom: 6 }}>Body Fat % (Optional)</label>
            <input
              type="number"
              placeholder="e.g. 14.5"
              value={bodyFatInput}
              onChange={(e) => setBodyFatInput(e.target.value)}
              style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT }}
            />
          </div>
          <Button onClick={handleAddWeight} style={{ marginTop: 6 }}>Log Measurement</Button>
        </div>
      </Card>
    </div>
  );
}
