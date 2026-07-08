/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect } from "react";
import { useTheme } from "../../../../context/ThemeContext";
import Card from "../../../../components/common/Card";
import Button from "../../../../components/common/Button";
import { useUser } from "../../../../context/UserContext";
import { useAuth } from "../../../../context/AuthContext";
import { userService } from "../../../../services/userService";

export default function Measurements() {
  const { SURFACE2, BORDER, TEXT, MUTED } = useTheme();
  const { awardXp, triggerToast } = useUser();
  const { user } = useAuth();

  const [logs, setLogs] = useState([]);
  const [inputs, setInputs] = useState({
    chest: "",
    waist: "",
    arms: "",
    shoulders: "",
    legs: ""
  });

  useEffect(() => {
    if (user) {
      userService.getMeasurements(user.id)
        .then(data => {
          setLogs(data);
          localStorage.setItem(`body_measurements_${user.id}`, JSON.stringify(data));
        })
        .catch(err => {
          console.error("Error loading measurements from Supabase:", err);
          const saved = localStorage.getItem(`body_measurements_${user.id}`);
          if (saved) {
            try { setLogs(JSON.parse(saved)); } catch { /* ignore */ }
          }
        });
    } else {
      const saved = localStorage.getItem("body_measurements_guest");
      if (saved) {
        try { setLogs(JSON.parse(saved)); } catch { /* ignore */ }
      }
    }
  }, [user]);

  const handleSave = () => {
    if (!inputs.chest && !inputs.waist && !inputs.arms && !inputs.shoulders && !inputs.legs) {
      alert("Please fill out at least one measurement!");
      return;
    }
    const log = {
      date: new Date().toLocaleDateString(),
      chest: inputs.chest ? parseFloat(inputs.chest) : null,
      waist: inputs.waist ? parseFloat(inputs.waist) : null,
      arms: inputs.arms ? parseFloat(inputs.arms) : null,
      shoulders: inputs.shoulders ? parseFloat(inputs.shoulders) : null,
      legs: inputs.legs ? parseFloat(inputs.legs) : null
    };

    if (user) {
      userService.logMeasurements(user.id, log)
        .then(created => {
          setLogs(prev => [created, ...prev]);
          const next = [created, ...logs];
          localStorage.setItem(`body_measurements_${user.id}`, JSON.stringify(next));
        })
        .catch(err => {
          console.error("Error saving measurements to Supabase:", err);
          const next = [{ id: Date.now(), ...log }, ...logs];
          setLogs(next);
          localStorage.setItem(`body_measurements_${user.id}`, JSON.stringify(next));
        });
    } else {
      const next = [{ id: Date.now(), ...log }, ...logs];
      setLogs(next);
      localStorage.setItem("body_measurements_guest", JSON.stringify(next));
    }

    awardXp(10, "Logged Body Measurements");
    triggerToast("📏 Measurements saved! +10 XP");
    setInputs({ chest: "", waist: "", arms: "", shoulders: "", legs: "" });
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 24 }}>
      {/* List of measurements */}
      <Card>
        <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 14 }}>Measurement History</h3>
        {logs.length === 0 ? (
          <p style={{ color: MUTED, fontSize: 13, gridColumn: "1/-1", textAlign: "center", padding: "20px 0" }}>No measurement logs found.</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {logs.map(log => (
              <div key={log.id} style={{ padding: "12px 16px", background: SURFACE2, borderRadius: 12 }}>
                <div style={{ fontSize: 11, color: MUTED, marginBottom: 8, fontWeight: 700 }}>{log.date}</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 14, fontSize: 13, color: TEXT }}>
                  {log.chest && <span>Chest: <strong>{log.chest} cm</strong></span>}
                  {log.waist && <span>Waist: <strong>{log.waist} cm</strong></span>}
                  {log.arms && <span>Arms: <strong>{log.arms} cm</strong></span>}
                  {log.shoulders && <span>Shoulders: <strong>{log.shoulders} cm</strong></span>}
                  {log.legs && <span>Legs: <strong>{log.legs} cm</strong></span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Input form */}
      <Card style={{ height: "fit-content" }}>
        <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 16 }}>Log Body Metrics</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div>
            <label style={{ fontSize: 11, color: MUTED, display: "block", marginBottom: 6 }}>Chest (cm)</label>
            <input
              type="number"
              placeholder="e.g. 98"
              value={inputs.chest}
              onChange={(e) => setInputs({ ...inputs, chest: e.target.value })}
              style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT, fontSize: 13 }}
            />
          </div>
          <div>
            <label style={{ fontSize: 11, color: MUTED, display: "block", marginBottom: 6 }}>Waist (cm)</label>
            <input
              type="number"
              placeholder="e.g. 82"
              value={inputs.waist}
              onChange={(e) => setInputs({ ...inputs, waist: e.target.value })}
              style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT, fontSize: 13 }}
            />
          </div>
          <div>
            <label style={{ fontSize: 11, color: MUTED, display: "block", marginBottom: 6 }}>Arms (cm)</label>
            <input
              type="number"
              placeholder="e.g. 36"
              value={inputs.arms}
              onChange={(e) => setInputs({ ...inputs, arms: e.target.value })}
              style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT, fontSize: 13 }}
            />
          </div>
          <div>
            <label style={{ fontSize: 11, color: MUTED, display: "block", marginBottom: 6 }}>Shoulders (cm)</label>
            <input
              type="number"
              placeholder="e.g. 112"
              value={inputs.shoulders}
              onChange={(e) => setInputs({ ...inputs, shoulders: e.target.value })}
              style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT, fontSize: 13 }}
            />
          </div>
          <div>
            <label style={{ fontSize: 11, color: MUTED, display: "block", marginBottom: 6 }}>Legs (cm)</label>
            <input
              type="number"
              placeholder="e.g. 56"
              value={inputs.legs}
              onChange={(e) => setInputs({ ...inputs, legs: e.target.value })}
              style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT, fontSize: 13 }}
            />
          </div>
          <Button onClick={handleSave} style={{ marginTop: 8 }}>Save Measurements</Button>
        </div>
      </Card>
    </div>
  );
}
