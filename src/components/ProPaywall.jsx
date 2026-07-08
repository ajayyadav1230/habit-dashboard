import { useTheme } from "../context/ThemeContext";

export default function ProPaywall({ activeTab, setActiveTab }) {
  const { SURFACE, BORDER, TEXT, MUTED, G } = useTheme();

  const tabNames = {
    vault: "Personal Knowledge Vault (Second Brain)",
    focus: "Distraction-Free Focus Mode",
    ai: "AI Performance Review Scanners",
  };

  return (
    <div
      style={{
        background: SURFACE,
        border: `1px solid ${BORDER}`,
        borderRadius: 20,
        padding: "48px 24px",
        textAlign: "center",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "400px",
        maxWidth: "500px",
        margin: "0 auto",
        boxShadow: "0 10px 30px rgba(0,0,0,0.15)",
      }}
      className="fade-in"
    >
      <div style={{ fontSize: 56, marginBottom: 16 }}>★</div>
      <h2 style={{ fontSize: 22, fontWeight: 800, color: G }}>Unlock Premium Feature</h2>
      <p style={{ color: TEXT, fontSize: 14, fontWeight: "bold", marginTop: 12 }}>
        {tabNames[activeTab] || "This premium feature"} is locked.
      </p>
      <p style={{ color: MUTED, fontSize: 13, marginTop: 6, maxWidth: 350, lineHeight: 1.5 }}>
        Unlock ultimate performance metrics, wearable integrations, custom skins, and AI Coach analytics by upgrading to a Pro Plan.
      </p>

      <button
        onClick={() => setActiveTab("dashboard")} // Set back to dashboard or handle upgrade click
        style={{
          marginTop: 24,
          padding: "12px 32px",
          borderRadius: 10,
          border: "none",
          background: G,
          color: "#000",
          fontWeight: 700,
          cursor: "pointer",
          fontSize: 13,
          boxShadow: `0 4px 15px ${G}33`,
        }}
      >
        Return to Dashboard
      </button>
    </div>
  );
}
