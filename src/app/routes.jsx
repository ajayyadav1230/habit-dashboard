import { Routes, Route, Navigate } from "react-router-dom";
import { useState } from "react";
import useAuth from "../hooks/useAuth";
import PageWrapper from "../components/layout/PageWrapper";
import LandingPage from "../components/LandingPage";
import Login from "../Login";

// Import features
import Dashboard from "../features/dashboard/Dashboard";
import DailyPlanner from "../features/planner/DailyPlanner";
import HabitList from "../features/habits/HabitList";
import FitnessDashboard from "../features/fitness/FitnessDashboard";
import AiCoach from "../features/ai/AiCoach";
import Friends from "../features/social/Friends";
import Subscription from "../features/shop/Subscription";
import Loader from "../components/common/Loader";
import GoalPilot from "../features/goalpilot/GoalPilot";
import PwaInstallPrompt from "../components/PwaInstallPrompt";

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <Loader fullScreen />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <PageWrapper>{children}</PageWrapper>;
}

export default function AppRoutes() {
  const { user, loading } = useAuth();
  const [showLoginModal, setShowLoginModal] = useState(false);

  if (loading) {
    return <Loader fullScreen />;
  }

  return (
    <>
      <PwaInstallPrompt />
      <Routes>
      {/* Public Landing & Login page */}
      <Route
        path="/login"
        element={
          user ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <>
              <LandingPage onGetStarted={() => setShowLoginModal(true)} />
              {showLoginModal && (
                <div
                  style={{
                    position: "fixed",
                    inset: 0,
                    background: "rgba(0,0,0,0.8)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    zIndex: 1001,
                  }}
                  onClick={() => setShowLoginModal(false)}
                >
                  <div
                    style={{
                      background: "#111118",
                      border: "1px solid #1e1e2e",
                      borderRadius: 20,
                      padding: 0,
                      width: "auto",
                      overflow: "hidden",
                      position: "relative",
                    }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      onClick={() => setShowLoginModal(false)}
                      style={{
                        position: "absolute",
                        top: 15,
                        right: 15,
                        background: "none",
                        border: "none",
                        color: "#5a5a7a",
                        fontSize: 20,
                        cursor: "pointer",
                        fontWeight: "bold",
                        zIndex: 10,
                      }}
                    >
                      ✕
                    </button>
                    <Login />
                  </div>
                </div>
              )}
            </>
          )
        }
      />

      {/* Protected SaaS features */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/planner"
        element={
          <ProtectedRoute>
            <DailyPlanner />
          </ProtectedRoute>
        }
      />
      <Route
        path="/habits"
        element={
          <ProtectedRoute>
            <HabitList />
          </ProtectedRoute>
        }
      />
      <Route
        path="/fitness"
        element={
          <ProtectedRoute>
            <FitnessDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/ai-coach"
        element={
          <ProtectedRoute>
            <AiCoach />
          </ProtectedRoute>
        }
      />
      <Route
        path="/social"
        element={
          <ProtectedRoute>
            <Friends />
          </ProtectedRoute>
        }
      />
      <Route
        path="/shop"
        element={
          <ProtectedRoute>
            <Subscription />
          </ProtectedRoute>
        }
      />
      <Route
        path="/goalpilot"
        element={
          <ProtectedRoute>
            <GoalPilot />
          </ProtectedRoute>
        }
      />

      {/* Fallback redirect */}
      <Route
        path="*"
        element={<Navigate to={user ? "/dashboard" : "/login"} replace />}
      />
    </Routes>
    </>
  );
}
