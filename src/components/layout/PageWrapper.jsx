import { useState, useRef } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import ThemeBackground from "./ThemeBackground";
import useDeviceType from "../../hooks/useDeviceType";

const MOBILE_TABS = [
  { id: "dashboard", icon: "🏠", label: "Dashboard", path: "/dashboard" },
  { id: "planner",   icon: "📅", label: "Planner",   path: "/planner" },
  { id: "habits",    icon: "🔥", label: "Habits",    path: "/habits" },
  { id: "fitness",   icon: "🏃‍♂️", label: "Fitness",   path: "/fitness" },
  { id: "shop",      icon: "🛒", label: "Shop",      path: "/shop" },
];

export default function PageWrapper({ children }) {
  const { theme, G, G2, BORDER, TEXT, MUTED, SURFACE2 } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { isMobile } = useDeviceType();
  const [fabOpen, setFabOpen] = useState(false);
  const navigate = useNavigate();

  // Mobile Native Gestures Refs
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);

  const triggerHaptic = (pattern) => {
    if (typeof window !== "undefined" && window.navigator && window.navigator.vibrate) {
      try {
        window.navigator.vibrate(pattern);
      } catch (e) {}
    }
  };

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e) => {
    if (!isMobile) return;
    const endX = e.changedTouches[0].clientX;
    const endY = e.changedTouches[0].clientY;
    const diffX = endX - touchStartX.current;
    const diffY = endY - touchStartY.current;

    // Swipe threshold to transition tabs: 120px width, minimal vertical deviation
    if (Math.abs(diffX) > 120 && Math.abs(diffY) < 60) {
      const currentTabIdx = MOBILE_TABS.findIndex((tab) => tab.path === window.location.pathname);
      if (currentTabIdx === -1) return;

      if (diffX > 0) {
        // Swipe Right -> previous tab
        const prevTabIdx = currentTabIdx > 0 ? currentTabIdx - 1 : MOBILE_TABS.length - 1;
        navigate(MOBILE_TABS[prevTabIdx].path);
        triggerHaptic([20]);
      } else {
        // Swipe Left -> next tab
        const nextTabIdx = currentTabIdx < MOBILE_TABS.length - 1 ? currentTabIdx + 1 : 0;
        navigate(MOBILE_TABS[nextTabIdx].path);
        triggerHaptic([20]);
      }
    }
  };

  const handleQuickAction = (path) => {
    triggerHaptic([15]);
    setFabOpen(false);
    navigate(path);
  };

  return (
    <div
      className={`app-shell spatial-shell ${theme === "dark" ? "dark" : ""}`}
      data-theme={theme}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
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
      {isMobile && (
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
        </div>
      )}

      {/* Global Floating Action Button (FAB) for Mobile */}
      {isMobile && (
        <>
          <button
            onClick={() => { setFabOpen(!fabOpen); triggerHaptic([15]); }}
            className="fab-btn"
            style={{
              position: "fixed",
              right: 20,
              bottom: 96,
              width: 56,
              height: 56,
              borderRadius: "50%",
              background: `linear-gradient(135deg, ${G}, ${G2})`,
              border: "none",
              boxShadow: "0 8px 24px rgba(0, 255, 136, 0.4)",
              color: "#000",
              fontSize: 24,
              fontWeight: "bold",
              cursor: "pointer",
              zIndex: 9999,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "transform 0.2s ease"
            }}
          >
            <span style={{ transform: fabOpen ? "rotate(45deg)" : "rotate(0deg)", transition: "transform 0.2s ease", display: "inline-block" }}>+</span>
          </button>

          {/* Quick Actions Bottom Sheet Backdrop */}
          {fabOpen && (
            <div
              className="fab-backdrop"
              onClick={() => setFabOpen(false)}
              style={{
                position: "fixed",
                inset: 0,
                background: "rgba(0, 0, 0, 0.6)",
                backdropFilter: "blur(4px)",
                zIndex: 9997,
                animation: "fadeIn 0.2s ease"
              }}
            />
          )}

          {/* Quick Actions Bottom Sheet Container */}
          <div
            className={`fab-bottom-sheet ${fabOpen ? "open" : ""}`}
            style={{
              position: "fixed",
              left: 0,
              right: 0,
              bottom: 0,
              background: "#111118",
              borderTop: `1px solid ${BORDER}44`,
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              padding: "24px 20px 40px",
              zIndex: 9998,
              boxShadow: "0 -10px 40px rgba(0,0,0,0.5)",
              transform: fabOpen ? "translateY(0)" : "translateY(100%)",
              transition: "transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)"
            }}
          >
            <div className="bottom-sheet-drag-handle" />
            <h4 style={{ fontSize: 13, fontWeight: 800, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 16 }}>Quick Actions</h4>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <button
                onClick={() => handleQuickAction("/habits?action=new")}
                className="fab-action-item"
                style={{
                  background: SURFACE2, border: `1px solid ${BORDER}33`, borderRadius: 16,
                  padding: "16px", display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
                  cursor: "pointer", color: TEXT, fontWeight: 700, fontSize: 13
                }}
              >
                <span style={{ fontSize: 24 }}>🔥</span>
                <span>New Habit</span>
              </button>
              <button
                onClick={() => handleQuickAction("/planner?action=new")}
                className="fab-action-item"
                style={{
                  background: SURFACE2, border: `1px solid ${BORDER}33`, borderRadius: 16,
                  padding: "16px", display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
                  cursor: "pointer", color: TEXT, fontWeight: 700, fontSize: 13
                }}
              >
                <span style={{ fontSize: 24 }}>📅</span>
                <span>New Task</span>
              </button>
              <button
                onClick={() => handleQuickAction("/fitness?action=log")}
                className="fab-action-item"
                style={{
                  background: SURFACE2, border: `1px solid ${BORDER}33`, borderRadius: 16,
                  padding: "16px", display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
                  cursor: "pointer", color: TEXT, fontWeight: 700, fontSize: 13
                }}
              >
                <span style={{ fontSize: 24 }}>🏃‍♂️</span>
                <span>Log Workout</span>
              </button>
              <button
                onClick={() => handleQuickAction("/ai-coach")}
                className="fab-action-item"
                style={{
                  background: SURFACE2, border: `1px solid ${BORDER}33`, borderRadius: 16,
                  padding: "16px", display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
                  cursor: "pointer", color: TEXT, fontWeight: 700, fontSize: 13
                }}
              >
                <span style={{ fontSize: 24 }}>🤖</span>
                <span>Ask AI</span>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
