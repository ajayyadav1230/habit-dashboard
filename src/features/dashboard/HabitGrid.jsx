import { useTheme } from "../../context/ThemeContext";

function fmt(d) {
  return d.toISOString().split("T")[0];
}

function parseDate(s) {
  const [y, m, d] = s.split("-");
  return new Date(y, m - 1, d);
}

export default function HabitGrid({ habits, tracking, onToggle }) {
  const { G, SURFACE2, TEXT } = useTheme();
  const today = new Date();
  
  const days = Array.from({ length: 28 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - 27 + i);
    return fmt(d);
  });
  
  const weeks = [];
  for (let w = 0; w < 4; w++) weeks.push(days.slice(w * 7, w * 7 + 7));
  
  const isToday = (d) => d === fmt(today);
  const isDone = (hid, d) =>
    tracking.find((t) => String(t.habit_id) === String(hid) && t.date === d)?.completed;

  return (
    <div className="dashboard-table-wrap" style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: "3px" }}>
        <thead>
          <tr>
            <th
              style={{
                width: 160,
                textAlign: "left",
                padding: "4px 8px",
                color: "#5a5a7a",
                fontSize: 11,
                fontWeight: 600,
              }}
            >
              HABIT
            </th>
            {weeks.map((wk, wi) => (
              <th
                key={wi}
                colSpan={7}
                style={{
                  textAlign: "center",
                  padding: "4px 0",
                  color: "#5a5a7a",
                  fontSize: 11,
                  fontWeight: 500,
                }}
              >
                W{wi + 1}
              </th>
            ))}
          </tr>
          <tr>
            <th />
            {days.map((d) => (
              <th
                key={d}
                style={{
                  fontSize: 9,
                  color: isToday(d) ? G : "#5a5a7a",
                  fontWeight: isToday(d) ? 700 : 400,
                  padding: "2px 0",
                  textAlign: "center",
                  minWidth: 22,
                }}
              >
                {parseDate(d).getDate()}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {habits.map((h) => (
            <tr key={h.habit_id}>
              <td style={{ padding: "4px 8px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: "50%",
                      background: h.color,
                      flexShrink: 0,
                    }}
                  />
                  <span
                    style={{
                      fontSize: 12,
                      color: TEXT,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      maxWidth: 130,
                    }}
                  >
                    {h.habit_name}
                  </span>
                </div>
              </td>
              {days.map((d) => {
                const done = isDone(h.habit_id, d);
                const today_ = isToday(d);
                return (
                  <td key={d} style={{ textAlign: "center", padding: "2px 1px" }}>
                    <button
                      onClick={() => onToggle(h.habit_id, d)}
                      title={`${h.habit_name} — ${d}`}
                      style={{
                        width: 20,
                        height: 20,
                        borderRadius: 5,
                        border: "none",
                        cursor: "pointer",
                        background: done ? h.color : today_ ? `${h.color}22` : SURFACE2,
                        outline: today_ ? `1px solid ${h.color}66` : "none",
                        transition: "all 0.15s",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 10,
                      }}
                    >
                      {done ? "✓" : ""}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
