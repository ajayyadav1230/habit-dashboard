import * as React from "react";

interface GaugeProps {
  value: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  color?: string;
}

export function Gauge({ value, size = 110, strokeWidth = 8, label, color = "#3b82f6" }: GaugeProps) {
  const circleSize = 100;
  const radius = circleSize / 2 - strokeWidth / 2;
  const circumference = 2 * Math.PI * radius;
  const strokePercent = Math.min(Math.max(value, 0), 100);
  const strokeDasharray = `${(strokePercent / 100) * circumference} ${circumference}`;

  return (
    <div className="relative flex flex-col items-center group">
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox={`0 0 ${circleSize} ${circleSize}`}
          width="100%"
          height="100%"
          fill="none"
          className="transform -rotate-90 transition-transform duration-500 group-hover:scale-105"
        >
          {/* Track Circle */}
          <circle
            cx={circleSize / 2}
            cy={circleSize / 2}
            r={radius}
            stroke="rgba(255, 255, 255, 0.05)"
            strokeWidth={strokeWidth}
          />
          {/* Indicator Circle */}
          <circle
            cx={circleSize / 2}
            cy={circleSize / 2}
            r={radius}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={strokeDasharray}
            strokeDashoffset={0}
            style={{
              transition: "stroke-dasharray 1.2s cubic-bezier(0.16, 1, 0.3, 1)",
            }}
          />
        </svg>
        {/* Center Text */}
        <div className="absolute inset-0 flex items-center justify-center flex-col">
          <span className="text-xl font-black text-white leading-none">{value}%</span>
        </div>
      </div>
      {label && (
        <span className="mt-3 text-[10px] tracking-widest font-black uppercase text-muted-foreground opacity-80 group-hover:text-white transition-colors duration-300">
          {label}
        </span>
      )}
    </div>
  );
}

export default Gauge;
