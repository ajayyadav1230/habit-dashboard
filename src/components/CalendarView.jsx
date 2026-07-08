import { useTheme } from "../context/ThemeContext";

export default function CalendarView({ selectedDate, setSelectedDate }) {
  const { SURFACE, SURFACE2, BORDER, TEXT, MUTED, G } = useTheme();

  const year = selectedDate.getFullYear();
  const month = selectedDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const days = [];
  // Adjust firstDay index to fit Monday as first day if needed, or standard Sunday.
  // The original implementation checks firstDay and pushes nulls:
  for (let i = 0; i < firstDay; i++) days.push(null);
  for (let i = 1; i <= daysInMonth; i++) days.push(i);

  const monthName = selectedDate.toLocaleString("default", { month: "long" });

  return (
    <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 16, padding: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <button
          onClick={() => setSelectedDate(new Date(year, month - 1, 1))}
          style={{ background: "transparent", border: "none", color: TEXT, fontSize: 20, cursor: "pointer" }}
        >
          ◀
        </button>
        <h2 style={{ color: TEXT, fontSize: 18 }}>
          {monthName} {year}
        </h2>
        <button
          onClick={() => setSelectedDate(new Date(year, month + 1, 1))}
          style={{ background: "transparent", border: "none", color: TEXT, fontSize: 20, cursor: "pointer" }}
        >
          ▶
        </button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 8, textAlign: "center" }}>
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
          <div key={d} style={{ color: MUTED, fontSize: 12, fontWeight: 700 }}>
            {d}
          </div>
        ))}
        {days.map((day, index) => {
          if (!day) return <div key={index} />;
          const current = day === selectedDate.getDate() && month === selectedDate.getMonth();
          return (
            <button
              key={index}
              onClick={() => setSelectedDate(new Date(year, month, day))}
              style={{
                height: 40,
                borderRadius: 10,
                border: `1px solid ${current ? G : BORDER}`,
                background: current ? `${G}25` : SURFACE2,
                color: current ? G : TEXT,
                cursor: "pointer",
                fontWeight: current ? 800 : 500,
              }}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
}
