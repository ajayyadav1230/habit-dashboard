import { useTheme } from "../../context/ThemeContext";

export default function Button({
  children,
  onClick,
  variant = "primary", // "primary" | "secondary" | "danger" | "outline"
  disabled = false,
  style = {},
  className = "",
  type = "button"
}) {
  const { G, G2, BORDER, TEXT, MUTED } = useTheme();

  let bg = `linear-gradient(135deg, ${G}, ${G2})`;
  let color = "#fff";
  let border = "none";

  if (variant === "secondary") {
    bg = "rgba(255, 255, 255, 0.08)";
    color = TEXT;
    border = `1px solid ${BORDER}`;
  } else if (variant === "danger") {
    bg = "#ef4444";
    color = "#fff";
  } else if (variant === "outline") {
    bg = "transparent";
    color = TEXT;
    border = `1px solid ${BORDER}`;
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={className}
      style={{
        padding: "10px 20px",
        borderRadius: 10,
        border,
        background: disabled ? "rgba(255,255,255,0.03)" : bg,
        color: disabled ? MUTED : color,
        fontWeight: 700,
        fontSize: 13,
        cursor: disabled ? "not-allowed" : "pointer",
        transition: "all 0.15s ease",
        boxShadow: variant === "primary" && !disabled ? `0 4px 15px ${G}25` : "none",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        outline: "none",
        ...style
      }}
    >
      {children}
    </button>
  );
}
