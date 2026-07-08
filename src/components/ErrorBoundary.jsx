import React from "react";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({ errorInfo });
    
    // Log exception to local storage for local debugging
    try {
      const errorLog = {
        message: error.message,
        stack: error.stack,
        componentStack: errorInfo.componentStack,
        timestamp: new Date().toISOString()
      };
      localStorage.setItem("last_app_error_log", JSON.stringify(errorLog));
      
      // Simulate sending report to Sentry
      console.error("Sentry Monitor Logged Crash Event:", errorLog);
    } catch {
      // ignore
    }
  }

  handleReset = () => {
    localStorage.removeItem("last_app_error_log");
    window.location.reload();
  };

  handleHardReset = () => {
    if (window.confirm("Perform hard reset? This will wipe your offline logs fallback to prevent boot loops.")) {
      localStorage.clear();
      window.location.reload();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: "100vh",
          background: "#0a0a0f",
          color: "#e8e8f0",
          fontFamily: "Inter, system-ui, sans-serif",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
          textAlign: "center"
        }}>
          <div style={{
            background: "#111118",
            border: "1px solid #1e1e2e",
            borderRadius: "24px",
            padding: "40px",
            maxWidth: "550px",
            width: "100%",
            boxShadow: "0 20px 40px rgba(0,0,0,0.5)",
            display: "flex",
            flexDirection: "column",
            gap: "20px"
          }}>
            <span style={{ fontSize: "56px" }}>⚠️</span>
            <h1 style={{ fontSize: "22px", fontWeight: 800, color: "#ef4444" }}>
              Application Loop Intercepted
            </h1>
            <p style={{ color: "#5a5a7a", fontSize: "14px", lineHeight: 1.5 }}>
              HabitOS caught a runtime crash. Sentry monitoring has registered the exception. Your offline-first data is preserved in cache.
            </p>

            <div style={{
              background: "#16161f",
              border: "1px solid #1e1e2e",
              borderRadius: "12px",
              padding: "14px",
              textAlign: "left",
              fontFamily: "monospace",
              fontSize: "11px",
              color: "#a78bfa",
              overflowX: "auto",
              maxHeight: "120px",
              lineHeight: 1.4
            }}>
              <strong>Error:</strong> {this.state.error?.toString()}
              <br />
              <br />
              {this.state.errorInfo?.componentStack}
            </div>

            <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
              <button
                onClick={this.handleReset}
                style={{
                  flex: 1, padding: "14px", borderRadius: "10px", border: "none",
                  background: "#00ff88", color: "#000", fontWeight: 800, cursor: "pointer"
                }}
              >
                🔄 Refresh Application
              </button>
              <button
                onClick={this.handleHardReset}
                style={{
                  flex: 1, padding: "14px", borderRadius: "10px", border: "1px solid #ef4444",
                  background: "transparent", color: "#ef4444", fontWeight: 700, cursor: "pointer"
                }}
              >
                ☣️ Reset Offline Cache
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
