import { useState } from "react";
import { NavLink } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import ThemeBackground from "./ThemeBackground";

const MOBILE_TABS = [
  { id: "dashboard", icon: "🏠", label: "Dashboard", path: "/dashboard" },
  { id: "planner",   icon: "📅", label: "Planner",   path: "/planner" },
  { id: "habits",    icon: "🔥", label: "Habits",    path: "/habits" },
  { id: "fitness",   icon: "🏃‍♂️", label: "Fitness",   path: "/fitness" },
  { id: "shop",      icon: "🛒", label: "Shop",      path: "/shop" },
];

export default function PageWrapper({ children }) {
  const { theme, G, BORDER, TEXT, MUTED } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div
      className={`app-shell spatial-shell ${theme === "dark" ? "dark" : ""}`}
      data-theme={theme}
      style={{
        fontFamily: "'DM Sans', Inter, system-ui, sans-serif",
        minHeight: "100vh",
        color: TEXT,
      }}
    >
      <ThemeBackground />
      <style dangerouslySetInnerHTML={{ __html: `
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700;800;900&family=DM+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: ${BORDER}; border-radius: 4px; }
        ::-webkit-scrollbar-thumb:hover { background: ${MUTED}; }
        button { font-family: inherit; }
        input, select { font-family: inherit; }
        .kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(178px, 1fr)); gap: 16px; }
        .chart-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; }
        .task-grid { display: grid; grid-template-columns: 35% minmax(0, 1fr); gap: 20px; }
        .profile-grid { display: grid; grid-template-columns: 320px minmax(0, 1fr); gap: 24px; }
        .mobile-stack { display: flex; flex-direction: column; gap: 20px; }
        @media(max-width: 1040px) { .task-grid, .profile-grid { grid-template-columns: 1fr !important; } }
        @media(max-width: 900px) { .chart-grid { grid-template-columns: 1fr; } }
        @media(max-width: 600px) { .kpi-grid { grid-template-columns: 1fr; } }
        .nav-item { transition: all 0.15s; }
        .nav-item:hover { background: rgba(255,255,255,0.03) !important; }
        .glow { box-shadow: 0 0 20px ${G}33; }
        .pulse { animation: pulse 2s infinite; }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.6} }
        .fade-in { animation: fadeIn 0.4s ease; }
        @keyframes fadeIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
      `}} />

      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      {/* Main content (Floating glass viewport) */}
      <div className="main-content spatial-viewport">
        <Navbar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
        <main className="fade-in">{children}</main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <div className="mobile-bottom-nav">
        {MOBILE_TABS.map((tab) => (
          <NavLink
            key={tab.id}
            to={tab.path}
            className={({ isActive }) =>
              `mobile-bottom-nav-btn ${isActive ? "active" : ""}`
            }
            style={({ isActive }) => ({
              color: isActive ? G : MUTED,
              textDecoration: "none",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 4,
              fontSize: 10,
              fontWeight: 700,
              cursor: "pointer",
              flex: 1,
              padding: "8px 0",
              transition: "all 0.15s",
            })}
          >
            <span style={{ fontSize: 20 }}>{tab.icon}</span>
            <span>{tab.label}</span>
          </NavLink>
        ))}
        <button
          className="mobile-bottom-nav-btn"
          onClick={() => setSidebarOpen(true)}
          style={{
            background: "none",
            border: "none",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 4,
            fontSize: 10,
            fontWeight: 700,
            cursor: "pointer",
            flex: 1,
            padding: "8px 0",
            color: MUTED,
          }}
        >
          <span style={{ fontSize: 20 }}>☰</span>
          <span>More</span>
        </button>
      </div>
    </div>
  );
}
