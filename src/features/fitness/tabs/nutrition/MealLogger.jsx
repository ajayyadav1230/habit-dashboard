/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect } from "react";
import { useTheme } from "../../../../context/ThemeContext";
import Card from "../../../../components/common/Card";
import Button from "../../../../components/common/Button";
import { useUser } from "../../../../context/UserContext";
import { useAuth } from "../../../../context/AuthContext";
import { userService } from "../../../../services/userService";

export default function MealLogger() {
  const { SURFACE2, BORDER, TEXT, MUTED, G } = useTheme();
  const { awardXp, triggerToast } = useUser();
  const { user } = useAuth();
  const userId = user?.id;
  const todayStr = new Date().toISOString().split("T")[0];

  const calorieGoal = 2800;
  const proteinGoal = 150;
  const carbsGoal = 220;
  const fatGoal = 60;

  const [meals, setMeals] = useState([]);
  const [inputs, setInputs] = useState({
    name: "",
    category: "Breakfast",
    calories: "",
    protein: "",
    carbs: "",
    fat: ""
  });

  const [waterCups, setWaterCups] = useState(0); // 1 cup = 250ml

  useEffect(() => {
    if (userId) {
      userService.getMeals(userId)
        .then(data => {
          setMeals(data);
          localStorage.setItem(`meals_${userId}`, JSON.stringify(data));
        })
        .catch(err => {
          console.error("Error loading meals from Supabase:", err);
          const saved = localStorage.getItem(`meals_${userId}`);
          if (saved) {
            try { setMeals(JSON.parse(saved)); } catch { /* ignore */ }
          }
        });

      userService.getWaterCups(userId, todayStr)
        .then(cups => {
          setWaterCups(cups);
          localStorage.setItem(`water_${userId}`, String(cups));
        })
        .catch(err => {
          console.error("Error loading water from Supabase:", err);
          const saved = localStorage.getItem(`water_${userId}`);
          if (saved) {
            setWaterCups(parseInt(saved) || 0);
          }
        });
    } else {
      const savedMeals = localStorage.getItem("meals_guest");
      if (savedMeals) {
        try {
          setMeals(JSON.parse(savedMeals));
        } catch {
          // ignore
        }
      }

      const savedWater = localStorage.getItem("water_guest");
      if (savedWater) {
        setWaterCups(parseInt(savedWater) || 0);
      }
    }
  }, [userId]);

  const handleLogMeal = () => {
    if (!inputs.name.trim() || !inputs.calories) {
      alert("Please fill out name and calories!");
      return;
    }

    const meal = {
      name: inputs.name.trim(),
      category: inputs.category,
      calories: parseInt(inputs.calories),
      protein: parseInt(inputs.protein || 0),
      carbs: parseInt(inputs.carbs || 0),
      fat: parseInt(inputs.fat || 0),
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    };

    if (userId) {
      userService.logMeal(userId, meal)
        .then(created => {
          setMeals(prev => [created, ...prev]);
          const next = [created, ...meals];
          localStorage.setItem(`meals_${userId}`, JSON.stringify(next));
        })
        .catch(err => {
          console.error("Error saving meal to Supabase:", err);
          const offlineMeal = { id: Date.now(), ...meal };
          setMeals(prev => [offlineMeal, ...prev]);
          const next = [offlineMeal, ...meals];
          localStorage.setItem(`meals_${userId}`, JSON.stringify(next));
        });
    } else {
      const offlineMeal = { id: Date.now(), ...meal };
      setMeals(prev => [offlineMeal, ...prev]);
      const next = [offlineMeal, ...meals];
      localStorage.setItem("meals_guest", JSON.stringify(next));
    }

    awardXp(10, "Meal Logged");
    triggerToast("🍳 Meal logged! +10 XP");
    setInputs({
      name: "",
      category: "Breakfast",
      calories: "",
      protein: "",
      carbs: "",
      fat: ""
    });
  };

  const handleWaterClick = (change) => {
    const nextCups = Math.max(0, waterCups + change);
    setWaterCups(nextCups);

    if (userId) {
      userService.saveWaterCups(userId, todayStr, nextCups)
        .then(() => {
          localStorage.setItem(`water_${userId}`, String(nextCups));
        })
        .catch(err => {
          console.error("Error saving water to Supabase:", err);
          localStorage.setItem(`water_${userId}`, String(nextCups));
        });
    } else {
      localStorage.setItem("water_guest", String(nextCups));
    }

    if (change > 0) {
      awardXp(2, "Drank Water");
    }
  };

  const totals = meals.reduce((acc, m) => {
    acc.calories += m.calories;
    acc.protein += m.protein;
    acc.carbs += m.carbs;
    acc.fat += m.fat;
    return acc;
  }, { calories: 0, protein: 0, carbs: 0, fat: 0 });

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 24 }}>
      {/* Metrics Row */}
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        {/* Macros card */}
        <Card>
          <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 14 }}>Daily Macro Progress</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {/* Calories Progress Bar */}
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 6 }}>
                <span>Calories Consumed</span>
                <strong>{totals.calories} / {calorieGoal} kcal</strong>
              </div>
              <div style={{ height: 10, background: SURFACE2, borderRadius: 5, overflow: "hidden", border: `1px solid ${BORDER}33` }}>
                <div style={{ height: "100%", width: `${Math.min(100, (totals.calories / calorieGoal) * 100)}%`, background: G, borderRadius: 5 }} />
              </div>
            </div>
            {/* Protein Progress Bar */}
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 6 }}>
                <span>Protein Progress</span>
                <strong>{totals.protein} / {proteinGoal} g</strong>
              </div>
              <div style={{ height: 8, background: SURFACE2, borderRadius: 4, overflow: "hidden", border: `1px solid ${BORDER}33` }}>
                <div style={{ height: "100%", width: `${Math.min(100, (totals.protein / proteinGoal) * 100)}%`, background: "#38bdf8", borderRadius: 4 }} />
              </div>
            </div>
            {/* Carbs & Fat Row */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginTop: 4 }}>
              <div style={{ background: SURFACE2, padding: "10px 14px", borderRadius: 10 }}>
                <span style={{ fontSize: 10, color: MUTED }}>Carbs logged</span>
                <strong style={{ fontSize: 14, color: TEXT, display: "block", marginTop: 4 }}>{totals.carbs} / {carbsGoal} g</strong>
              </div>
              <div style={{ background: SURFACE2, padding: "10px 14px", borderRadius: 10 }}>
                <span style={{ fontSize: 10, color: MUTED }}>Fats logged</span>
                <strong style={{ fontSize: 14, color: TEXT, display: "block", marginTop: 4 }}>{totals.fat} / {fatGoal} g</strong>
              </div>
            </div>
          </div>
        </Card>

        {/* Water log card */}
        <Card>
          <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 14 }}>💧 Hydration Tracker</h3>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div>
              <strong style={{ fontSize: 24, color: "#38bdf8" }}>{(waterCups * 0.25).toFixed(2)} L</strong>
              <span style={{ fontSize: 12, color: MUTED, display: "block", marginTop: 2 }}>{waterCups} / 12 cups consumed today</span>
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button
                onClick={() => handleWaterClick(1)}
                style={{ padding: "8px 16px", borderRadius: 8, border: "none", background: "#38bdf815", color: "#38bdf8", fontWeight: 700, fontSize: 12, cursor: "pointer" }}
              >
                + 1 Cup (250ml)
              </button>
              <button
                onClick={() => handleWaterClick(-1)}
                style={{ padding: "8px 16px", borderRadius: 8, border: `1px solid ${BORDER}`, background: "transparent", color: MUTED, fontSize: 12, cursor: "pointer" }}
              >
                - 1 Cup
              </button>
            </div>
          </div>
        </Card>

        {/* Food Logs List */}
        <Card>
          <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 14 }}>📋 Meal Logs</h3>
          {meals.length === 0 ? (
            <p style={{ color: MUTED, fontSize: 13, textAlign: "center", padding: "20px 0" }}>No meals logged yet today.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {meals.map(m => (
                <div key={m.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 14px", background: SURFACE2, borderRadius: 10 }}>
                  <div>
                    <strong style={{ fontSize: 13, color: TEXT }}>{m.name}</strong>
                    <span style={{ fontSize: 11, color: MUTED, display: "block", marginTop: 2 }}>{m.category} · {m.time} · P: {m.protein}g C: {m.carbs}g F: {m.fat}g</span>
                  </div>
                  <strong style={{ fontSize: 14, color: G }}>{m.calories} kcal</strong>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Log Form */}
      <Card style={{ height: "fit-content" }}>
        <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 16 }}>Log Food Item</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div>
            <label style={{ fontSize: 11, color: MUTED, display: "block", marginBottom: 6 }}>Meal Description</label>
            <input
              placeholder="e.g. Oats and whey protein"
              value={inputs.name}
              onChange={(e) => setInputs({ ...inputs, name: e.target.value })}
              style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT, fontSize: 13 }}
            />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div>
              <label style={{ fontSize: 11, color: MUTED, display: "block", marginBottom: 6 }}>Meal Type</label>
              <select
                value={inputs.category}
                onChange={(e) => setInputs({ ...inputs, category: e.target.value })}
                style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT, fontSize: 13 }}
              >
                <option>Breakfast</option>
                <option>Lunch</option>
                <option>Dinner</option>
                <option>Snacks</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: 11, color: MUTED, display: "block", marginBottom: 6 }}>Calories (kcal)</label>
              <input
                type="number"
                placeholder="e.g. 450"
                value={inputs.calories}
                onChange={(e) => setInputs({ ...inputs, calories: e.target.value })}
                style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT, fontSize: 13 }}
              />
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
            <div>
              <label style={{ fontSize: 10, color: MUTED, display: "block", marginBottom: 6 }}>Protein (g)</label>
              <input
                type="number"
                placeholder="P"
                value={inputs.protein}
                onChange={(e) => setInputs({ ...inputs, protein: e.target.value })}
                style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT, fontSize: 13 }}
              />
            </div>
            <div>
              <label style={{ fontSize: 10, color: MUTED, display: "block", marginBottom: 6 }}>Carbs (g)</label>
              <input
                type="number"
                placeholder="C"
                value={inputs.carbs}
                onChange={(e) => setInputs({ ...inputs, carbs: e.target.value })}
                style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT, fontSize: 13 }}
              />
            </div>
            <div>
              <label style={{ fontSize: 10, color: MUTED, display: "block", marginBottom: 6 }}>Fat (g)</label>
              <input
                type="number"
                placeholder="F"
                value={inputs.fat}
                onChange={(e) => setInputs({ ...inputs, fat: e.target.value })}
                style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT, fontSize: 13 }}
              />
            </div>
          </div>
          <Button onClick={handleLogMeal} style={{ marginTop: 8 }}>Log Food</Button>
        </div>
      </Card>
    </div>
  );
}
