import { NavLink } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { useUser } from "../../context/UserContext";
import { t } from "../../lib/i18n";

const TABS = [
  { id: "dashboard",   icon: "🏠", label: "Dashboard",   path: "/dashboard" },
  { id: "planner",     icon: "📅", label: "Planner",     path: "/planner" },
  { id: "habits",      icon: "🔥", label: "Habits",      path: "/habits" },
  { id: "fitness",     icon: "🏃‍♂️", label: "Fitness",     path: "/fitness" },
  { id: "ai_coach",    icon: "🧠", label: "AI Coach",    path: "/ai-coach" },
  { id: "goalpilot",   icon: "🧭", label: "GoalPilot AI", path: "/goalpilot" },
  { id: "social",      icon: "👤", label: "Social",      path: "/social" },
  { id: "shop",        icon: "🛒", label: "Shop & SaaS", path: "/shop" },
];

export default function Sidebar({ sidebarOpen, setSidebarOpen }) {
  const { G, G2, MUTED } = useTheme();
  const { user } = useAuth();
  const { xp, languageCode } = useUser();

  const userInitial = user?.email?.charAt(0)?.toUpperCase() || "G";
  const userLevel = Math.floor(xp / 1000) + 1;

  return (
    <>
      <div
        className="spatial-pill-nav sidebar"
        style={{
          transform: sidebarOpen ? "translateX(0)" : undefined,
          transition: "transform 0.3s ease-in-out",
        }}
      >
        {/* Top: Logo */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: 42,
            width: 42,
            borderRadius: "50%",
            background: `linear-gradient(135deg, ${G}, ${G2})`,
            fontSize: 18,
            color: "#000",
            fontWeight: 900,
            marginBottom: 20,
          }}
        >
          ⬡
        </div>

        {/* Middle: Icon navigation list */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 12,
            width: "100%",
            alignItems: "center",
          }}
        >
          {TABS.map((tab) => (
            <NavLink
              key={tab.id}
              to={tab.path}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `spatial-circle-btn nav-item ${isActive ? "active" : ""}`
              }
              style={({ isActive }) => ({
                color: isActive ? G : MUTED,
                textDecoration: "none",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
              })}
            >
              <span style={{ fontSize: 20 }}>{tab.icon}</span>
              <span className="spatial-tooltip">{t(tab.id, languageCode)}</span>
            </NavLink>
          ))}
        </div>

        {/* Bottom: Profile Button link */}
        <NavLink
          to="/shop"
          style={{ textDecoration: "none" }}
          onClick={() => setSidebarOpen(false)}
        >
          <div className="spatial-circle-btn nav-item" style={{ width: 44, height: 44 }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: "50%",
                background: `linear-gradient(135deg,#a78bfa,#00ccff)`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 13,
                fontWeight: 700,
                color: "#fff",
              }}
            >
              {userInitial}
            </div>
            <span className="spatial-tooltip">
              Profile (Lv.{userLevel})
            </span>
          </div>
        </NavLink>
      </div>

      {sidebarOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.5)",
            zIndex: 150,
          }}
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </>
  );
}
