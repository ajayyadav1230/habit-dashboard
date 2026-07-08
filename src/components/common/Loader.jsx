import { useTheme } from "../../context/ThemeContext";

export default function Loader({ size = 40, fullScreen = false }) {
  const { G, BG, TEXT } = useTheme();

  const loaderMarkup = (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
      <div
        style={{
          width: size,
          height: size,
          border: `3px solid rgba(255,255,255,0.05)`,
          borderTop: `3px solid ${G}`,
          borderRadius: "50%",
          animation: "spin 1s linear infinite",
        }}
      />
      <span style={{ fontSize: 13, fontWeight: 500, color: TEXT, letterSpacing: "0.05em" }}>
        Loading HabitOS...
      </span>
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}} />
    </div>
  );

  if (fullScreen) {
    return (
      <div
        style={{
          position: "fixed",
          inset: 0,
          background: BG,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 9999,
        }}
      >
        {loaderMarkup}
      </div>
    );
  }

  return (
    <div style={{ display: "flex", justifyContent: "center", padding: 32 }}>
      {loaderMarkup}
    </div>
  );
}
