import { useTheme } from "../../context/ThemeContext";

export default function Card({ children, style = {}, onClick, className = "" }) {
  const { SURFACE, BORDER, BORDER_STYLE, TEXT, CARD_STYLE, GLOW_INTENSITY } = useTheme();

  // Determine border, shadow, and glassmorphism styling dynamically
  let backdropFilter = "blur(25px)";
  let boxShadow = "0 20px 60px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.08)";
  let border = BORDER_STYLE || `1px solid ${BORDER}`;

  if (CARD_STYLE === "solid") {
    backdropFilter = "none";
    boxShadow = "none";
  } else if (CARD_STYLE === "elevated") {
    backdropFilter = "none";
    boxShadow = GLOW_INTENSITY || "0 10px 30px rgba(0,0,0,0.15)";
  } else if (CARD_STYLE === "glass") {
    backdropFilter = "blur(25px)";
    boxShadow = GLOW_INTENSITY 
      ? `${GLOW_INTENSITY}, inset 0 1px 0 rgba(255, 255, 255, 0.08)`
      : "0 20px 60px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.08)";
  }

  return (
    <div
      className={className}
      onClick={onClick}
      style={{
        background: SURFACE,
        border,
        borderRadius: 24,
        padding: 24,
        color: TEXT,
        cursor: onClick ? "pointer" : "default",
        backdropFilter,
        WebkitBackdropFilter: backdropFilter,
        transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
        boxShadow,
        ...style,
      }}
    >
      {children}
    </div>
  );
}
