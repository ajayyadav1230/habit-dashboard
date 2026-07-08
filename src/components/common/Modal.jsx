import { useTheme } from "../../context/ThemeContext";

export default function Modal({ onClose, children, width = 400 }) {
  const { SURFACE, BORDER } = useTheme();

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.7)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: SURFACE,
          border: `1px solid ${BORDER}`,
          borderRadius: 20,
          padding: 32,
          width: width,
          maxWidth: "90vw",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}
