import { useRef } from "react";
import { useTheme } from "../context/ThemeContext";
import Modal from "./Modal";

export default function ShareCardModal({ stats, topHabit, onClose }) {
  const { G, G2 } = useTheme();
  const cardRef = useRef(null);

  const downloadCard = () => {
    if (!cardRef.current) return;
    const svgEl = cardRef.current.querySelector("svg");
    if (!svgEl) return;

    const svgData = new XMLSerializer().serializeToString(svgEl);
    const svgBlob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 600;
      canvas.height = 750;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(img, 0, 0, 600, 750);
        URL.revokeObjectURL(url);
        const a = document.createElement("a");
        a.href = canvas.toDataURL("image/png");
        a.download = "habit-achievement.png";
        a.click();
      }
    };
    img.src = url;
  };

  return (
    <Modal onClose={onClose}>
      <div ref={cardRef} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        <svg width="300" height="375" viewBox="0 0 600 750" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="bgGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0a0a0f" />
              <stop offset="100%" stopColor="#111118" />
            </linearGradient>
          </defs>
          <rect width="600" height="750" rx="28" fill="url(#bgGrad)" />
          <rect
            x="20"
            y="20"
            width="560"
            height="710"
            rx="20"
            fill="none"
            stroke={G}
            strokeOpacity="0.25"
            strokeWidth="2"
          />
          <text x="300" y="120" textAnchor="middle" fontSize="64" fontFamily="sans-serif">
            🔥
          </text>
          <text x="300" y="200" textAnchor="middle" fontSize="40" fontWeight="800" fill={G} fontFamily="sans-serif">
            {stats.streak} Day Streak
          </text>
          <text x="300" y="320" textAnchor="middle" fontSize="56" fontFamily="sans-serif">
            🏆
          </text>
          <text
            x="300"
            y="380"
            textAnchor="middle"
            fontSize="26"
            fontWeight="700"
            fill="#e8e8f0"
            fontFamily="sans-serif"
          >
            {topHabit?.habit_name || "Building Habits"}
          </text>
          <text x="300" y="490" textAnchor="middle" fontSize="48" fontWeight="800" fill="#e8e8f0" fontFamily="sans-serif">
            {stats.completionRate}%
          </text>
          <text x="300" y="525" textAnchor="middle" fontSize="18" fill="#5a5a7a" fontFamily="sans-serif">
            Completion Rate
          </text>
          <text x="300" y="690" textAnchor="middle" fontSize="16" fill="#5a5a7a" fontFamily="sans-serif" letterSpacing="2">
            HABITOS
          </text>
        </svg>
      </div>
      <button
        onClick={downloadCard}
        style={{
          marginTop: 20,
          width: "100%",
          padding: 12,
          borderRadius: 10,
          border: "none",
          background: `linear-gradient(135deg,${G},${G2})`,
          color: "#000",
          fontWeight: 700,
          cursor: "pointer",
        }}
      >
        Download Image
      </button>
    </Modal>
  );
}
