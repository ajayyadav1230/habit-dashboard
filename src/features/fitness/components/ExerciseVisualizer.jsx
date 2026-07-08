import { useState, useEffect } from "react";
import { useTheme } from "../../../context/ThemeContext";

export default function ExerciseVisualizer({ exercise }) {
  const { SURFACE, SURFACE2, BORDER, TEXT, MUTED, G, G2 } = useTheme();
  const [viewMode, setViewMode] = useState("animation"); // animation | 360
  const [activeTooltip, setActiveTooltip] = useState(null);
  const [time, setTime] = useState(0);

  // Time ticker for animation phase
  useEffect(() => {
    let frameId;
    const startTime = performance.now();
    const tick = () => {
      setTime((performance.now() - startTime) / 1000);
      frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, []);

  if (!exercise) return null;

  const primary = exercise.primaryMuscles || [];
  const secondary = exercise.secondaryMuscles || [];
  const animationType = exercise.animationType || "cardio";

  // Calculate animated position t (0 to 1) using cosine wave for smooth back-and-forth loops
  const period = 3.0; // 3 seconds per rep
  const phaseAngle = (time % period) * (2 * Math.PI / period);
  const t = 0.5 - 0.5 * Math.cos(phaseAngle);
  const isConcentric = Math.sin(phaseAngle) > 0;

  // Colors and Theme
  const isDarkTheme = SURFACE2 === "#111118" || SURFACE2 === "#030303" || SURFACE === "#000" || SURFACE === "#18181b";

  // Global SVG defs for linear and radial gradients (3D shading and active highlights)
  const defs = (
    <defs>
      <linearGradient id="muscleActiveGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#ff7e5f" />
        <stop offset="100%" stopColor="#feb47b" />
      </linearGradient>
      <linearGradient id="muscleSecondaryGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#f97316" />
        <stop offset="100%" stopColor="#fdba74" />
      </linearGradient>
      <linearGradient id="bodySkinGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor={isDarkTheme ? "#52525b" : "#cbd5e1"} />
        <stop offset="50%" stopColor={isDarkTheme ? "#3f3f46" : "#94a3b8"} />
        <stop offset="100%" stopColor={isDarkTheme ? "#27272a" : "#64748b"} />
      </linearGradient>
      <linearGradient id="shortsGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#1e293b" />
        <stop offset="100%" stopColor="#0f172a" />
      </linearGradient>
      <radialGradient id="glowEffect" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#ff7e5f" stopOpacity="0.6" />
        <stop offset="100%" stopColor="#ff7e5f" stopOpacity="0" />
      </radialGradient>
    </defs>
  );

  // Active muscle checkers
  const isMuscleActive = (muscleName) => primary.some(m => m.toLowerCase() === muscleName.toLowerCase());
  const isMuscleSecondary = (muscleName) => secondary.some(m => m.toLowerCase() === muscleName.toLowerCase());

  // 3D coordinate system rotation & projection around Y-axis (Turntable rotation)
  const project3D = (pt, angleDeg) => {
    const angleRad = (angleDeg * Math.PI) / 180;
    const cos = Math.cos(angleRad);
    const sin = Math.sin(angleRad);

    const rx = pt.x * cos - pt.z * sin;
    const rz = pt.x * sin + pt.z * cos;

    return {
      x: 90 + rx,
      y: 95 + pt.y,
      z: rz
    };
  };

  // Optimal fixed camera angle for focused animation view
  const getOptimalAngle = () => {
    switch (animationType) {
      case "press": return 75;
      case "pushup": return 65;
      case "squat": return 55;
      case "row": return 60;
      case "plank": return 80;
      default: return 45;
    }
  };

  // Determine current rotation angle: constant 360-degree rotation over 10 seconds or fixed optimal view
  const cameraAngle = viewMode === "360" ? (time * 36) % 360 : getOptimalAngle();

  // Get joint coordinates in 3D space based on the exercise phase t (0 to 1)
  const get3DCoordinates = () => {
    const nameLower = exercise.name.toLowerCase();
    const isDumbbell = exercise.equipment.toLowerCase().includes("dumbbell") || nameLower.includes("dumbbell");

    // Standard standing joints base
    let head = { x: 0, y: -45, z: 0 };
    let neck = { x: 0, y: -35, z: 0 };
    let shoulderL = { x: -16, y: -30, z: 0 };
    let shoulderR = { x: 16, y: -30, z: 0 };
    let elbowL = { x: -18, y: -2, z: 0 };
    let elbowR = { x: 18, y: -2, z: 0 };
    let wristL = { x: -18, y: 26, z: 0 };
    let wristR = { x: 18, y: 26, z: 0 };
    let hipL = { x: -11, y: 25, z: 0 };
    let hipR = { x: 11, y: 25, z: 0 };
    let kneeL = { x: -11, y: 65, z: 0 };
    let kneeR = { x: 11, y: 65, z: 0 };
    let ankleL = { x: -11, y: 105, z: 0 };
    let ankleR = { x: 11, y: 105, z: 0 };

    let equipmentElements = null;
    let cues;

    // Helper to render a 3D gym weight stack
    const renderWeightStack = (stackBottom, stackTop, angle) => {
      const topProj = project3D(stackTop, angle);
      const bottomProj = project3D(stackBottom, angle);
      return (
        <g>
          {/* Guide rods */}
          <line x1={topProj.x} y1={topProj.y} x2={bottomProj.x} y2={bottomProj.y} stroke="#64748b" strokeWidth="2" opacity="0.6" />
          {/* Stacked weights (they lift up when pulling) */}
          {[0, 1, 2, 3, 4, 5, 6].map(i => {
            const wY = bottomProj.y - 10 - i * 8 + (isConcentric ? -8 * t : 0);
            return (
              <rect key={i} x={bottomProj.x - 8} y={wY} width="16" height="6" rx="1" fill="#334155" stroke="#1e293b" strokeWidth="0.8" />
            );
          })}
        </g>
      );
    };

    switch (animationType) {
      case "curl": {
        // Pinned elbows, forearms rotating up
        elbowL = { x: -16, y: 2, z: 4 };
        elbowR = { x: 16, y: 2, z: 4 };

        const curlAngle = (125 * t) * Math.PI / 180;
        const dy = Math.cos(curlAngle) * 26;
        const dz = Math.sin(curlAngle) * 26;

        wristL = { x: -16, y: 2 + dy, z: 4 + dz };
        wristR = { x: 16, y: 2 + dy, z: 4 + dz };

        // Render dumbbells in 3D
        equipmentElements = (angle) => {
          const pL = project3D(wristL, angle);
          const pR = project3D(wristR, angle);
          return (
            <g>
              {/* Left Dumbbell */}
              <line x1={pL.x - 10} y1={pL.y} x2={pL.x + 10} y2={pL.y} stroke="#94a3b8" strokeWidth="2.5" />
              <rect x={pL.x - 14} y={pL.y - 7} width="4" height="14" fill="#1e293b" rx="1" />
              <rect x={pL.x + 10} y={pL.y - 7} width="4" height="14" fill="#1e293b" rx="1" />
              {/* Right Dumbbell */}
              <line x1={pR.x - 10} y1={pR.y} x2={pR.x + 10} y2={pR.y} stroke="#94a3b8" strokeWidth="2.5" />
              <rect x={pR.x - 14} y={pR.y - 7} width="4" height="14" fill="#1e293b" rx="1" />
              <rect x={pR.x + 10} y={pR.y - 7} width="4" height="14" fill="#1e293b" rx="1" />
            </g>
          );
        };

        cues = [
          { pt: elbowR, text: "Keep elbows pinned to your sides", type: "correct" },
          { pt: wristR, text: "Squeeze biceps at the peak contraction", type: "correct" }
        ];
        break;
      }
      case "squat": {
        // Hips drop, knees bend forward, torso leans forward
        const dyHip = 32 * t;
        const dzKnee = 14 * t;
        const dyKnee = 8 * t;

        hipL = { x: -11, y: 25 + dyHip, z: -4 * t };
        hipR = { x: 11, y: 25 + dyHip, z: -4 * t };

        kneeL = { x: -13, y: 65 + dyKnee, z: dzKnee };
        kneeR = { x: 13, y: 65 + dyKnee, z: dzKnee };

        shoulderL = { x: -16, y: -30 + 16 * t, z: 15 * t };
        shoulderR = { x: 16, y: -30 + 16 * t, z: 15 * t };
        neck = { x: 0, y: -35 + 16 * t, z: 15 * t };
        head = { x: 0, y: -45 + 16 * t, z: 15 * t };

        // Barbell on shoulders
        equipmentElements = (angle) => {
          const pL = project3D({ x: -35, y: shoulderL.y, z: shoulderL.z }, angle);
          const pR = project3D({ x: 35, y: shoulderR.y, z: shoulderR.z }, angle);
          return (
            <g>
              <line x1={pL.x} y1={pL.y} x2={pR.x} y2={pR.y} stroke="#64748b" strokeWidth="4.5" strokeLinecap="round" />
              <circle cx={pL.x} cy={pL.y} r="8" fill="#334155" />
              <circle cx={pR.x} cy={pR.y} r="8" fill="#334155" />
            </g>
          );
        };

        cues = [
          { pt: kneeR, text: "Ensure knees track in line with feet", type: "correct" },
          { pt: hipR, text: "Lower until thighs are parallel to ground", type: "correct" }
        ];
        break;
      }
      case "press": {
        // Lying flat bench press setup
        head = { x: -45, y: 15, z: 0 };
        neck = { x: -35, y: 15, z: 0 };
        shoulderL = { x: -28, y: 15, z: -12 };
        shoulderR = { x: -28, y: 15, z: 12 };
        hipL = { x: 15, y: 15, z: -10 };
        hipR = { x: 15, y: 15, z: 10 };
        kneeL = { x: 32, y: 48, z: -14 };
        kneeR = { x: 32, y: 48, z: 14 };
        ankleL = { x: 32, y: 88, z: -14 };
        ankleR = { x: 32, y: 88, z: 14 };

        const pressTravel = -24 + 40 * t;
        wristL = { x: -28, y: pressTravel, z: -12 };
        wristR = { x: -28, y: pressTravel, z: 12 };

        elbowL = { x: -28, y: 10 + 20 * t, z: -22 + 8 * t };
        elbowR = { x: -28, y: 10 + 20 * t, z: 22 - 8 * t };

        equipmentElements = (angle) => {
          const benchHead = project3D({ x: -55, y: 19, z: 0 }, angle);
          const benchHip = project3D({ x: 22, y: 19, z: 0 }, angle);
          const handL = project3D(wristL, angle);
          const handR = project3D(wristR, angle);

          return (
            <g>
              {/* Bench */}
              <line x1={benchHead.x} y1={benchHead.y} x2={benchHip.x} y2={benchHip.y} stroke="#334155" strokeWidth="6" strokeLinecap="round" />
              {/* Bar or dumbbells */}
              {isDumbbell ? (
                <g>
                  <line x1={handL.x - 7} y1={handL.y} x2={handL.x + 7} y2={handL.y} stroke="#64748b" strokeWidth="3" />
                  <rect x={handL.x - 9} y={handL.y - 5} width="2" height="10" fill="#1e293b" />
                  <rect x={handL.x + 7} y={handL.y - 5} width="2" height="10" fill="#1e293b" />
                  <line x1={handR.x - 7} y1={handR.y} x2={handR.x + 7} y2={handR.y} stroke="#64748b" strokeWidth="3" />
                  <rect x={handR.x - 9} y={handR.y - 5} width="2" height="10" fill="#1e293b" />
                  <rect x={handR.x + 7} y={handR.y - 5} width="2" height="10" fill="#1e293b" />
                </g>
              ) : (
                <g>
                  <line x1={handL.x} y1={handL.y} x2={handR.x} y2={handR.y} stroke="#94a3b8" strokeWidth="3.5" />
                  <circle cx={handL.x} cy={handL.y} r="6" fill="#475569" />
                  <circle cx={handR.x} cy={handR.y} r="6" fill="#475569" />
                </g>
              )}
            </g>
          );
        };

        cues = [
          { pt: wristR, text: "Drive dumbbells straight up vertically", type: "correct" },
          { pt: shoulderR, text: "Keep shoulder blades retracted and flat", type: "correct" }
        ];
        break;
      }
      case "pushup": {
        // Tilted body pushup setup
        const pushTravel = 32 + 22 * t;
        head = { x: -38, y: pushTravel - 12, z: 0 };
        neck = { x: -28, y: pushTravel - 8, z: 0 };
        shoulderL = { x: -24, y: pushTravel - 6, z: -11 };
        shoulderR = { x: -24, y: pushTravel - 6, z: 11 };
        hipL = { x: 12, y: pushTravel + 15, z: -8 };
        hipR = { x: 12, y: pushTravel + 15, z: 8 };
        kneeL = { x: 42, y: pushTravel + 32, z: -8 };
        kneeR = { x: 42, y: pushTravel + 32, z: 8 };
        ankleL = { x: 72, y: pushTravel + 48, z: -8 };
        ankleR = { x: 72, y: pushTravel + 48, z: 8 };

        wristL = { x: -24, y: 76, z: -11 };
        wristR = { x: -24, y: 76, z: 11 };

        elbowL = { x: -22, y: 55 + 15 * t, z: -18 + 5 * t };
        elbowR = { x: -22, y: 55 + 15 * t, z: 18 - 5 * t };

        equipmentElements = (angle) => {
          const floor = project3D({ x: -70, y: 77, z: 0 }, angle);
          const floorEnd = project3D({ x: 90, y: 77, z: 0 }, angle);
          return <line x1={floor.x} y1={floor.y} x2={floorEnd.x} y2={floorEnd.y} stroke={BORDER} strokeWidth="3" opacity="0.6" />;
        };

        cues = [
          { pt: hipR, text: "Do not let your hips sag", type: "warning" },
          { pt: elbowR, text: "Keep elbows tucked in at 45 degrees", type: "correct" }
        ];
        break;
      }
      case "pullup": {
        // Hanging pulling body up
        const pullTravel = -12 * t;
        wristL = { x: -20, y: -58, z: 0 };
        wristR = { x: 20, y: -58, z: 0 };

        shoulderL = { x: -16, y: -30 + pullTravel, z: 0 };
        shoulderR = { x: 16, y: -30 + pullTravel, z: 0 };
        neck = { x: 0, y: -35 + pullTravel, z: 0 };
        head = { x: 0, y: -45 + pullTravel, z: 0 };

        hipL = { x: -11, y: 15 + pullTravel, z: -4 * t };
        hipR = { x: 11, y: 15 + pullTravel, z: -4 * t };
        kneeL = { x: -11, y: 50 + pullTravel, z: -12 };
        kneeR = { x: 11, y: 50 + pullTravel, z: -12 };
        ankleL = { x: -11, y: 82 + pullTravel, z: -8 };
        ankleR = { x: 11, y: 82 + pullTravel, z: -8 };

        elbowL = { x: -24 + 8 * t, y: -44 + 8 * t, z: -4 };
        elbowR = { x: 24 - 8 * t, y: -44 + 8 * t, z: -4 };

        equipmentElements = (angle) => {
          const barStart = project3D({ x: -35, y: -58, z: 0 }, angle);
          const barEnd = project3D({ x: 35, y: -58, z: 0 }, angle);
          return <line x1={barStart.x} y1={barStart.y} x2={barEnd.x} y2={barEnd.y} stroke="#475569" strokeWidth="4.5" strokeLinecap="round" />;
        };

        cues = [
          { pt: head, text: "Clear your chin over the bar", type: "correct" },
          { pt: elbowR, text: "Drive elbows down to engage lats", type: "correct" }
        ];
        break;
      }
      case "pulldown": {
        // Lat Pulldown Machine
        const pullTravel = 35 * t;
        wristL = { x: -24, y: -58 + pullTravel, z: 0 };
        wristR = { x: 24, y: -58 + pullTravel, z: 0 };

        elbowL = { x: -28 + 10 * t, y: -45 + 24 * t, z: -4 };
        elbowR = { x: 28 - 10 * t, y: -45 + 24 * t, z: -4 };

        equipmentElements = (angle) => {
          const seat = project3D({ x: 0, y: 35, z: 0 }, angle);
          const towerTop = project3D({ x: 0, y: -65, z: -15 }, angle);
          const towerBottom = project3D({ x: 0, y: 90, z: -15 }, angle);
          const barL = project3D(wristL, angle);
          const barR = project3D(wristR, angle);

          return (
            <g>
              {/* Seat block */}
              <rect x={seat.x - 14} y={seat.y - 4} width="28" height="6" rx="2" fill="#1e293b" />
              {/* Gym Machine Main Post */}
              <line x1={towerTop.x} y1={towerTop.y} x2={towerBottom.x} y2={towerBottom.y} stroke="#475569" strokeWidth="5.5" />
              {/* Lat bar */}
              <line x1={barL.x - 8} y1={barL.y} x2={barR.x + 8} y2={barR.y} stroke="#334155" strokeWidth="4" strokeLinecap="round" />
              {/* Cable lines from pulley to hands */}
              <line x1={towerTop.x} y1={towerTop.y} x2={barL.x} y2={barL.y} stroke="#64748b" strokeWidth="1.2" opacity="0.65" />
              <line x1={towerTop.x} y1={towerTop.y} x2={barR.x} y2={barR.y} stroke="#64748b" strokeWidth="1.2" opacity="0.65" />
              {/* Weight Stack */}
              {renderWeightStack({ x: 18, y: 80, z: -15 }, { x: 18, y: -30, z: -15 }, angle)}
            </g>
          );
        };

        cues = [
          { pt: wristR, text: "Pull down to the collarbone", type: "correct" },
          { pt: elbowR, text: "Lead the movement with elbows", type: "correct" }
        ];
        break;
      }
      case "row": {
        // Seated Cable Row Machine (bench row)
        hipL = { x: -11, y: 25, z: -5 };
        hipR = { x: 11, y: 25, z: -5 };
        kneeL = { x: -11, y: 55, z: 6 };
        kneeR = { x: 11, y: 55, z: 6 };
        ankleL = { x: -11, y: 88, z: 0 };
        ankleR = { x: 11, y: 88, z: 0 };

        shoulderL = { x: -16, y: 0, z: 22 };
        shoulderR = { x: 16, y: 0, z: 22 };
        neck = { x: 0, y: -5, z: 22 };
        head = { x: 0, y: -10, z: 28 };

        const rowTravel = -18 * t;
        wristL = { x: -18, y: 35 + rowTravel, z: 18 - 8 * t };
        wristR = { x: 18, y: 35 + rowTravel, z: 18 - 8 * t };

        elbowL = { x: -22, y: 20 + rowTravel, z: 8 - 12 * t };
        elbowR = { x: 22, y: 20 + rowTravel, z: 8 - 12 * t };

        equipmentElements = (angle) => {
          const seat = project3D({ x: 0, y: 32, z: -15 }, angle);
          const footplate = project3D({ x: 0, y: 82, z: 12 }, angle);
          const pulley = project3D({ x: 0, y: 82, z: 28 }, angle);
          const handL = project3D(wristL, angle);
          const handR = project3D(wristR, angle);

          return (
            <g>
              {/* Row bench seat */}
              <line x1={seat.x} y1={seat.y} x2={footplate.x} y2={footplate.y} stroke="#475569" strokeWidth="4" />
              <rect x={seat.x - 12} y={seat.y - 4} width="24" height="6" rx="2" fill="#1e293b" />
              {/* Footplates */}
              <line x1={footplate.x - 14} y1={footplate.y - 5} x2={footplate.x + 14} y2={footplate.y + 5} stroke="#334155" strokeWidth="3" />
              {/* Cables coming from low pulley */}
              <line x1={pulley.x} y1={pulley.y} x2={handL.x} y2={handL.y} stroke="#64748b" strokeWidth="1.2" opacity="0.65" />
              <line x1={pulley.x} y1={pulley.y} x2={handR.x} y2={handR.y} stroke="#64748b" strokeWidth="1.2" opacity="0.65" />
              {/* Weight Stack */}
              {renderWeightStack({ x: -22, y: 80, z: 28 }, { x: -22, y: -20, z: 28 }, angle)}
            </g>
          );
        };

        cues = [
          { pt: neck, text: "Keep spine neutral, do not round back", type: "warning" },
          { pt: wristR, text: "Pull barbell up towards lower chest", type: "correct" }
        ];
        break;
      }
      case "shoulderPress": {
        // Pressing overhead
        const pressTravel = -44 * t;
        wristL = { x: -18, y: -26 + pressTravel, z: 4 };
        wristR = { x: 18, y: -26 + pressTravel, z: 4 };

        elbowL = { x: -22 + 8 * t, y: -15 + pressTravel * 0.5, z: 4 - 4 * t };
        elbowR = { x: 22 - 8 * t, y: -15 + pressTravel * 0.5, z: 4 - 4 * t };

        equipmentElements = (angle) => {
          const pL = project3D(wristL, angle);
          const pR = project3D(wristR, angle);
          return (
            <g>
              {/* Dumbbells */}
              <circle cx={pL.x} cy={pL.y} r="5" fill="#334155" />
              <circle cx={pR.x} cy={pR.y} r="5" fill="#334155" />
              <line x1={pL.x - 7} y1={pL.y} x2={pL.x + 7} y2={pL.y} stroke="#475569" strokeWidth="3" />
              <line x1={pR.x - 7} y1={pR.y} x2={pR.x + 7} y2={pR.y} stroke="#475569" strokeWidth="3" />
            </g>
          );
        };

        cues = [
          { pt: wristR, text: "Avoid flaring elbows wide outward", type: "correct" },
          { pt: head, text: "Press weights straight up overhead", type: "correct" }
        ];
        break;
      }
      case "plank": {
        // Flat forearm bridge
        const breath = 1.5 * Math.sin(time * 3);
        head = { x: -55, y: 40 + breath * 0.1, z: 0 };
        neck = { x: -44, y: 42 + breath * 0.1, z: 0 };
        shoulderL = { x: -40, y: 44, z: -10 };
        shoulderR = { x: -40, y: 44, z: 10 };
        hipL = { x: 0, y: 46 + breath * 0.3, z: -8 };
        hipR = { x: 0, y: 46 + breath * 0.3, z: 8 };
        kneeL = { x: 30, y: 55, z: -8 };
        kneeR = { x: 30, y: 55, z: 8 };
        ankleL = { x: 60, y: 65, z: -8 };
        ankleR = { x: 60, y: 65, z: 8 };

        elbowL = { x: -40, y: 72, z: -10 };
        elbowR = { x: -40, y: 72, z: 10 };
        wristL = { x: -52, y: 72, z: -10 };
        wristR = { x: -52, y: 72, z: 10 };

        equipmentElements = (angle) => {
          const floor = project3D({ x: -75, y: 73, z: 0 }, angle);
          const floorEnd = project3D({ x: 75, y: 73, z: 0 }, angle);
          return <line x1={floor.x} y1={floor.y} x2={floorEnd.x} y2={floorEnd.y} stroke={BORDER} strokeWidth="3" opacity="0.6" />;
        };

        cues = [
          { pt: hipR, text: "Align shoulders, hips and ankles straight", type: "correct" }
        ];
        break;
      }
      case "pushdown": {
        // Standing tricep pushdown machine
        elbowL = { x: -16, y: -2, z: 4 };
        elbowR = { x: 16, y: -2, z: 4 };

        const pushdownAngle = (90 * (1 - t)) * Math.PI / 180;
        const dy = Math.cos(pushdownAngle) * 26;
        const dz = Math.sin(pushdownAngle) * 26;

        wristL = { x: -16, y: -2 + dy, z: 4 + dz };
        wristR = { x: 16, y: -2 + dy, z: 4 + dz };

        equipmentElements = (angle) => {
          const towerTop = project3D({ x: 0, y: -65, z: -15 }, angle);
          const towerBottom = project3D({ x: 0, y: 90, z: -15 }, angle);
          const handL = project3D(wristL, angle);
          const handR = project3D(wristR, angle);

          return (
            <g>
              {/* Gym Machine Main Column */}
              <line x1={towerTop.x} y1={towerTop.y} x2={towerBottom.x} y2={towerBottom.y} stroke="#475569" strokeWidth="5.5" />
              {/* Pulley cables */}
              <line x1={towerTop.x} y1={towerTop.y} x2={handL.x} y2={handL.y} stroke="#64748b" strokeWidth="1.2" opacity="0.65" />
              <line x1={towerTop.x} y1={towerTop.y} x2={handR.x} y2={handR.y} stroke="#64748b" strokeWidth="1.2" opacity="0.65" />
              {/* Rope attachment handle */}
              <line x1={handL.x - 2} y1={handL.y} x2={handR.x + 2} y2={handR.y} stroke="#334155" strokeWidth="3.5" strokeLinecap="round" />
              {/* Weight Stack */}
              {renderWeightStack({ x: 18, y: 80, z: -15 }, { x: 18, y: -30, z: -15 }, angle)}
            </g>
          );
        };

        cues = [
          { pt: elbowR, text: "Keep elbows pinned to sides", type: "correct" },
          { pt: wristR, text: "Squeeze triceps at full extension", type: "correct" }
        ];
        break;
      }
      case "overheadExtension": {
        elbowL = { x: -12, y: -38, z: 8 };
        elbowR = { x: 12, y: -38, z: 8 };

        const extensionAngle = (45 + 95 * t) * Math.PI / 180;
        const dy = -Math.sin(extensionAngle) * 24;
        const dz = -Math.cos(extensionAngle) * 24;

        wristL = { x: -12, y: -38 + dy, z: 8 + dz };
        wristR = { x: 12, y: -38 + dy, z: 8 + dz };

        equipmentElements = (angle) => {
          const handL = project3D(wristL, angle);
          const handR = project3D(wristR, angle);
          const midX = (handL.x + handR.x) / 2;
          const midY = (handL.y + handR.y) / 2;
          return (
            <g>
              <line x1={midX - 6} y1={midY} x2={midX + 6} y2={midY} stroke="#94a3b8" strokeWidth="2.5" />
              <circle cx={midX - 6} cy={midY} r="7" fill="#1e293b" />
              <circle cx={midX + 6} cy={midY} r="7" fill="#1e293b" />
            </g>
          );
        };

        cues = [
          { pt: elbowR, text: "Keep elbows pointing straight forward", type: "correct" },
          { pt: wristR, text: "Ensure full range of motion behind head", type: "correct" }
        ];
        break;
      }
      case "legExtension": {
        // Sitting leg extension gym machine
        head = { x: -15, y: -45, z: 0 };
        neck = { x: -15, y: -35, z: 0 };
        shoulderL = { x: -28, y: -30, z: -10 };
        shoulderR = { x: -4, y: -30, z: 10 };
        
        hipL = { x: -25, y: 25, z: -10 };
        hipR = { x: -2, y: 25, z: 10 };

        kneeL = { x: 5, y: 35, z: -12 };
        kneeR = { x: 28, y: 35, z: 12 };

        const extAngle = (90 * (1 - t)) * Math.PI / 180;
        const dy = Math.cos(extAngle) * 32;
        const dz = Math.sin(extAngle) * 32;

        ankleL = { x: 5 + dz, y: 35 + dy, z: -12 };
        ankleR = { x: 28 + dz, y: 35 + dy, z: 12 };

        equipmentElements = (angle) => {
          const seatFront = project3D({ x: -10, y: 28, z: 22 }, angle);
          const seatBack = project3D({ x: -28, y: 28, z: -10 }, angle);
          const backPadTop = project3D({ x: -28, y: -25, z: -10 }, angle);
          const backPadBottom = project3D({ x: -28, y: 25, z: -10 }, angle);

          const frameBase = project3D({ x: -28, y: 88, z: -10 }, angle);
          const pivot = project3D({ x: 16, y: 35, z: 12 }, angle);
          const rollerL = project3D(ankleL, angle);
          const rollerR = project3D(ankleR, angle);

          return (
            <g>
              {/* Support structural posts */}
              <line x1={backPadBottom.x} y1={backPadBottom.y} x2={frameBase.x} y2={frameBase.y} stroke="#475569" strokeWidth="5.5" />
              <line x1={seatBack.x} y1={seatBack.y} x2={pivot.x} y2={pivot.y} stroke="#475569" strokeWidth="4.5" />

              {/* Pads & Seat */}
              <line x1={seatBack.x} y1={seatBack.y} x2={seatFront.x} y2={seatFront.y} stroke="#1e293b" strokeWidth="6.5" strokeLinecap="round" />
              <line x1={backPadBottom.x} y1={backPadBottom.y} x2={backPadTop.x} y2={backPadTop.y} stroke="#0f172a" strokeWidth="8" strokeLinecap="round" />

              {/* Pivoting extension arms */}
              <line x1={pivot.x} y1={pivot.y} x2={rollerL.x} y2={rollerL.y} stroke="#cbd5e1" strokeWidth="3" />
              <line x1={pivot.x} y1={pivot.y} x2={rollerR.x} y2={rollerR.y} stroke="#cbd5e1" strokeWidth="3" />
              
              {/* Roller pad cylinders */}
              <circle cx={rollerL.x} cy={rollerL.y} r="6.5" fill="#1e293b" />
              <circle cx={rollerR.x} cy={rollerR.y} r="6.5" fill="#1e293b" />
              {/* Weight stack in background */}
              {renderWeightStack({ x: -44, y: 70, z: -25 }, { x: -44, y: -20, z: -25 }, angle)}
            </g>
          );
        };

        cues = [
          { pt: kneeR, text: "Squeeze quadriceps hard at the top", type: "correct" }
        ];
        break;
      }
      case "legCurl": {
        // Lying Hamstring Curl machine
        head = { x: -50, y: 15, z: 0 };
        neck = { x: -40, y: 18, z: 0 };
        shoulderL = { x: -35, y: 22, z: -10 };
        shoulderR = { x: -35, y: 22, z: 10 };
        hipL = { x: 10, y: 26, z: -8 };
        hipR = { x: 10, y: 26, z: 8 };

        kneeL = { x: 46, y: 26, z: -8 };
        kneeR = { x: 46, y: 26, z: 8 };

        const curlAngle = (120 * t) * Math.PI / 180;
        const dy = -Math.sin(curlAngle) * 32;
        const dz = -Math.cos(curlAngle) * 32;

        ankleL = { x: 46 + dz, y: 26 + dy, z: -8 };
        ankleR = { x: 46 + dz, y: 26 + dy, z: 8 };

        equipmentElements = (angle) => {
          const benchStart = project3D({ x: -58, y: 24, z: 0 }, angle);
          const benchEnd = project3D({ x: 46, y: 24, z: 0 }, angle);
          const pivot = project3D({ x: 46, y: 26, z: 10 }, angle);
          const rollerL = project3D(ankleL, angle);
          const rollerR = project3D(ankleR, angle);

          return (
            <g>
              {/* Support frame and pad */}
              <line x1={benchStart.x} y1={benchStart.y} x2={benchEnd.x} y2={benchEnd.y} stroke="#1e293b" strokeWidth="7.5" strokeLinecap="round" />
              <line x1={benchStart.x} y1={benchStart.y} x2={benchStart.x} y2={benchStart.y + 55} stroke="#475569" strokeWidth="4.5" />
              <line x1={benchEnd.x} y1={benchEnd.y} x2={benchEnd.x} y2={benchEnd.y + 55} stroke="#475569" strokeWidth="4.5" />
              
              {/* Swinging roller arms */}
              <line x1={pivot.x} y1={pivot.y} x2={rollerL.x} y2={rollerL.y} stroke="#cbd5e1" strokeWidth="3" />
              <line x1={pivot.x} y1={pivot.y} x2={rollerR.x} y2={rollerR.y} stroke="#cbd5e1" strokeWidth="3" />
              <circle cx={rollerL.x} cy={rollerL.y} r="6.5" fill="#1e293b" />
              <circle cx={rollerR.x} cy={rollerR.y} r="6.5" fill="#1e293b" />
              {/* Weight stack in background */}
              {renderWeightStack({ x: 62, y: 70, z: -25 }, { x: 62, y: -20, z: -25 }, angle)}
            </g>
          );
        };

        cues = [
          { pt: hipR, text: "Keep hips flat against the bench pad", type: "correct" }
        ];
        break;
      }
      case "legPress": {
        // Reclined Leg Press machine
        head = { x: -40, y: 10, z: 0 };
        neck = { x: -30, y: 15, z: 0 };
        shoulderL = { x: -24, y: 18, z: -10 };
        shoulderR = { x: -24, y: 18, z: 10 };
        hipL = { x: 18, y: 38, z: -8 };
        hipR = { x: 18, y: 38, z: 8 };

        // Extension stroke
        const pressExt = 20 + 35 * t;
        kneeL = { x: 18 + pressExt * 0.4, y: 38 - (28 - pressExt * 0.4), z: -12 };
        kneeR = { x: 18 + pressExt * 0.4, y: 38 - (28 - pressExt * 0.4), z: 12 };

        ankleL = { x: 18 + pressExt, y: 15, z: -12 };
        ankleR = { x: 18 + pressExt, y: 15, z: 12 };

        equipmentElements = (angle) => {
          const seatBack = project3D({ x: -28, y: 44, z: 0 }, angle);
          const seatBottom = project3D({ x: 20, y: 44, z: 0 }, angle);
          const footL = project3D(ankleL, angle);
          const footR = project3D(ankleR, angle);
          const midX = (footL.x + footR.x) / 2;
          const midY = (footL.y + footR.y) / 2;

          return (
            <g>
              {/* Backrest & seat */}
              <line x1={seatBack.x} y1={seatBack.y - 30} x2={seatBack.x} y2={seatBack.y} stroke="#1e293b" strokeWidth="6.5" strokeLinecap="round" />
              <line x1={seatBack.x} y1={seatBack.y} x2={seatBottom.x} y2={seatBottom.y} stroke="#0f172a" strokeWidth="7" strokeLinecap="round" />

              {/* Sled tracks */}
              <line x1={seatBottom.x} y1={seatBottom.y} x2={footL.x + 10} y2={footL.y - 20} stroke="#475569" strokeWidth="4.5" opacity="0.7" />
              
              {/* Leg press platform plate */}
              <line x1={midX - 12} y1={midY - 14} x2={midX + 12} y2={midY + 14} stroke="#111" strokeWidth="5" />
              {/* Weight stack in background */}
              {renderWeightStack({ x: 50, y: 80, z: -25 }, { x: 50, y: -20, z: -25 }, angle)}
            </g>
          );
        };

        cues = [
          { pt: ankleR, text: "Do not lock out knees at top", type: "warning" },
          { pt: hipR, text: "Keep lower back firmly flat on pad", type: "correct" }
        ];
        break;
      }
      case "fly": {
        // Pec Dec fly machine (matches user's uploaded chest fly machine image exactly!)
        const flyAngle = (75 - 65 * t) * Math.PI / 180;
        const dx = Math.sin(flyAngle) * 28;
        const dz = Math.cos(flyAngle) * 28;

        wristL = { x: -dx, y: -25, z: dz };
        wristR = { x: dx, y: -25, z: dz };

        elbowL = { x: -dx - 8 * (1 - t), y: -22, z: dz - 10 * (1 - t) };
        elbowR = { x: dx + 8 * (1 - t), y: -22, z: dz - 10 * (1 - t) };

        equipmentElements = (angle) => {
          const seatFront = project3D({ x: 0, y: 28, z: 12 }, angle);
          const seatBack = project3D({ x: 0, y: 28, z: -12 }, angle);
          const backPadTop = project3D({ x: 0, y: -45, z: -12 }, angle);
          const backPadBottom = project3D({ x: 0, y: 22, z: -12 }, angle);

          const frameTop = project3D({ x: 0, y: -65, z: -15 }, angle);
          const frameBottom = project3D({ x: 0, y: 90, z: -15 }, angle);

          const pivotL = project3D({ x: -10, y: -60, z: -10 }, angle);
          const pivotR = project3D({ x: 10, y: -60, z: -10 }, angle);

          const handL = project3D(wristL, angle);
          const handR = project3D(wristR, angle);

          return (
            <g>
              {/* Gym Machine Structural Posts */}
              <line x1={frameTop.x} y1={frameTop.y} x2={frameBottom.x} y2={frameBottom.y} stroke="#475569" strokeWidth="5.5" />
              <line x1={frameTop.x} y1={frameTop.y} x2={pivotL.x} y2={pivotL.y} stroke="#475569" strokeWidth="4.5" />
              <line x1={frameTop.x} y1={frameTop.y} x2={pivotR.x} y2={pivotR.y} stroke="#475569" strokeWidth="4.5" />

              {/* Pads & Seat */}
              <line x1={seatBack.x} y1={seatBack.y} x2={seatFront.x} y2={seatFront.y} stroke="#1e293b" strokeWidth="6.5" strokeLinecap="round" />
              <line x1={backPadBottom.x} y1={backPadBottom.y} x2={backPadTop.x} y2={backPadTop.y} stroke="#0f172a" strokeWidth="8" strokeLinecap="round" />

              {/* Pivoting machine swing arms (connected directly from pivots to hands) */}
              <line x1={pivotL.x} y1={pivotL.y} x2={handL.x} y2={handL.y} stroke="#cbd5e1" strokeWidth="3" />
              <line x1={pivotR.x} y1={pivotR.y} x2={handR.x} y2={handR.y} stroke="#cbd5e1" strokeWidth="3" />
              
              {/* Handles */}
              <line x1={handL.x} y1={handL.y - 8} x2={handL.x} y2={handL.y + 8} stroke="#000" strokeWidth="4" strokeLinecap="round" />
              <line x1={handR.x} y1={handR.y - 8} x2={handR.x} y2={handR.y + 8} stroke="#000" strokeWidth="4" strokeLinecap="round" />

              {/* Weight stack in background */}
              {renderWeightStack({ x: 22, y: 75, z: -20 }, { x: 22, y: -25, z: -20 }, angle)}
            </g>
          );
        };

        cues = [
          { pt: wristR, text: "Bring hands together, squeeze chest", type: "correct" },
          { pt: elbowR, text: "Maintain a slight bend in elbows", type: "correct" }
        ];
        break;
      }
      default: {
        // Cardio gait swing
        const swing = Math.sin(time * 8);
        kneeL = { x: -11, y: 65 + swing * 8, z: swing * 12 };
        kneeR = { x: 11, y: 65 - swing * 8, z: -swing * 12 };
        ankleL = { x: -11, y: 105 + swing * 4, z: swing * 18 };
        ankleR = { x: 11, y: 105 - swing * 4, z: -swing * 18 };

        elbowL = { x: -20, y: -4 + swing * 5, z: -swing * 10 };
        elbowR = { x: 20, y: -4 - swing * 5, z: swing * 10 };
        wristL = { x: -20, y: 22 + swing * 10, z: -swing * 15 };
        wristR = { x: 20, y: 22 - swing * 10, z: swing * 15 };

        cues = [
          { pt: head, text: "Look straight ahead and stand tall", type: "correct" }
        ];
        break;
      }
    }

    return {
      joints: { head, neck, shoulderL, shoulderR, elbowL, elbowR, wristL, wristR, hipL, hipR, kneeL, kneeR, ankleL, ankleR },
      equipmentElements,
      cues: cues || []
    };
  };

  const skeleton = get3DCoordinates();

  // Render method projecting 3D joints and drawing volumetric muscles
  const renderMannequin3D = (angle) => {
    const pts = {};
    Object.keys(skeleton.joints).forEach(key => {
      pts[key] = project3D(skeleton.joints[key], angle);
    });

    // Normalize Y-axis camera angle
    const angleNormalized = ((angle % 360) + 360) % 360;
    const isFacingLeft = angleNormalized > 0 && angleNormalized < 180;

    // Muscular vector segment drawer (creates bulging, tapered anatomical shapes with muscle fiber sheen)
    const renderMuscularLimb = (ptA, ptB, muscleGroup, baseThickness = 10, isUpperArm = false) => {
      const dx = ptB.x - ptA.x;
      const dy = ptB.y - ptA.y;
      const len = Math.sqrt(dx * dx + dy * dy);
      if (len < 1) return null;

      // Normal vector direction
      const nx = -dy / len;
      const ny = dx / len;

      const isActive = isMuscleActive(muscleGroup);
      const isSecondary = isMuscleSecondary(muscleGroup);

      let fillVal = "url(#bodySkinGrad)";
      let strokeVal = isDarkTheme ? "#27272a" : "#64748b";
      if (isActive) {
        fillVal = "url(#muscleActiveGrad)";
        strokeVal = "#ff7e5f";
      } else if (isSecondary) {
        fillVal = "url(#muscleSecondaryGrad)";
        strokeVal = "#f97316";
      }

      // Compute contoured muscle points: curves out in the center, tapers at ends
      const mid = { x: (ptA.x + ptB.x) / 2, y: (ptA.y + ptB.y) / 2 };

      // Flexing bulge factor for active bicep curls
      const isBicepFlex = isUpperArm && isMuscleActive("Arms") && isActive;
      const activeBulge = baseThickness * (isBicepFlex ? (1.3 + 0.15 * t) : 1.15);

      const ctrlL = { x: mid.x + nx * activeBulge, y: mid.y + ny * activeBulge };
      const ctrlR = { x: mid.x - nx * baseThickness * 0.8, y: mid.y - ny * baseThickness * 0.8 };

      const pathD = `
        M ${ptA.x - nx * baseThickness * 0.4},${ptA.y - ny * baseThickness * 0.4}
        Q ${ctrlL.x},${ctrlL.y} ${ptB.x - nx * baseThickness * 0.3},${ptB.y - ny * baseThickness * 0.3}
        L ${ptB.x + nx * baseThickness * 0.3},${ptB.y + ny * baseThickness * 0.3}
        Q ${ctrlR.x},${ctrlR.y} ${ptA.x + nx * baseThickness * 0.4},${ptA.y + ny * baseThickness * 0.4}
        Z
      `;

      return (
        <g key={`${ptA.x}-${ptB.x}-${muscleGroup}`}>
          {/* Muscular Contour Block */}
          <path
            d={pathD}
            fill={fillVal}
            stroke={strokeVal}
            strokeWidth="0.8"
            style={isActive ? { filter: "drop-shadow(0 0 3px rgba(255,126,95,0.7))" } : {}}
          />
          {/* Anatomical Muscle Fiber Striation Line */}
          <path
            d={`M ${ptA.x},${ptA.y} Q ${mid.x + nx * baseThickness * 0.15},${mid.y + ny * baseThickness * 0.15} ${ptB.x},${ptB.y}`}
            fill="none"
            stroke={isDarkTheme ? "rgba(255, 255, 255, 0.15)" : "rgba(255, 255, 255, 0.3)"}
            strokeWidth="0.8"
            strokeDasharray="2,3"
          />
        </g>
      );
    };

    const renderLimbR = () => (
      <g>
        {renderMuscularLimb(pts.hipR, pts.kneeR, "Legs", 13.5)}
        {renderMuscularLimb(pts.kneeR, pts.ankleR, "Legs", 10.5)}
        {renderMuscularLimb(pts.shoulderR, pts.elbowR, "Shoulders", 10.5, true)}
        {renderMuscularLimb(pts.elbowR, pts.wristR, "Arms", 8.5)}
      </g>
    );

    const renderLimbL = () => (
      <g>
        {renderMuscularLimb(pts.hipL, pts.kneeL, "Legs", 13.5)}
        {renderMuscularLimb(pts.kneeL, pts.ankleL, "Legs", 10.5)}
        {renderMuscularLimb(pts.shoulderL, pts.elbowL, "Shoulders", 10.5, true)}
        {renderMuscularLimb(pts.elbowL, pts.wristL, "Arms", 8.5)}
      </g>
    );

    // Contoured Torso rendering (pecs, abs grid, and lats)
    const renderMuscularTorso = () => {
      const isChestActive = isMuscleActive("Chest");
      const isCoreActive = isMuscleActive("Core");

      // Torso core contour path
      const chestCenter = { x: (pts.shoulderL.x + pts.shoulderR.x) / 2, y: (pts.shoulderL.y + pts.shoulderR.y) / 2 + 10 };

      // Left/Right pectoral outlines
      const pecL = `M ${pts.shoulderL.x},${pts.shoulderL.y} Q ${chestCenter.x},${chestCenter.y - 12} ${chestCenter.x},${chestCenter.y} L ${pts.hipL.x},${pts.hipL.y} Z`;
      const pecR = `M ${pts.shoulderR.x},${pts.shoulderR.y} Q ${chestCenter.x},${chestCenter.y - 12} ${chestCenter.x},${chestCenter.y} L ${pts.hipR.x},${pts.hipR.y} Z`;

      return (
        <g>
          {/* Main Torso Block */}
          <polygon
            points={`${pts.shoulderL.x},${pts.shoulderL.y} ${pts.shoulderR.x},${pts.shoulderR.y} ${pts.hipR.x},${pts.hipR.y} ${pts.hipL.x},${pts.hipL.y}`}
            fill="url(#bodySkinGrad)"
            stroke={isDarkTheme ? "#1e293b" : "#475569"}
            strokeWidth="1.2"
          />

          {/* Left Pectoral Plate */}
          <path
            d={pecL}
            fill={isChestActive ? "url(#muscleActiveGrad)" : "url(#bodySkinGrad)"}
            stroke={isChestActive ? "#ff7e5f" : (isDarkTheme ? "#3f3f46" : "#cbd5e1")}
            strokeWidth="0.8"
            opacity="0.9"
          />
          {/* Right Pectoral Plate */}
          <path
            d={pecR}
            fill={isChestActive ? "url(#muscleActiveGrad)" : "url(#bodySkinGrad)"}
            stroke={isChestActive ? "#ff7e5f" : (isDarkTheme ? "#3f3f46" : "#cbd5e1")}
            strokeWidth="0.8"
            opacity="0.9"
          />

          {/* Abs Grid overlay (detailed muscular 6-pack) */}
          <g opacity={isCoreActive ? 0.95 : 0.45} transform={`translate(${(pts.shoulderL.x + pts.shoulderR.x)/2 - 5}, ${(pts.shoulderL.y + pts.hipL.y)/2 - 10})`}>
            <rect x="0" y="0" width="4" height="6" rx="1" fill={isCoreActive ? "url(#muscleActiveGrad)" : "#94a3b8"} />
            <rect x="6" y="0" width="4" height="6" rx="1" fill={isCoreActive ? "url(#muscleActiveGrad)" : "#94a3b8"} />
            <rect x="0" y="8" width="4" height="6" rx="1" fill={isCoreActive ? "url(#muscleActiveGrad)" : "#94a3b8"} />
            <rect x="6" y="8" width="4" height="6" rx="1" fill={isCoreActive ? "url(#muscleActiveGrad)" : "#94a3b8"} />
            <rect x="0" y="16" width="4" height="6" rx="1" fill={isCoreActive ? "url(#muscleActiveGrad)" : "#94a3b8"} />
            <rect x="6" y="16" width="4" height="6" rx="1" fill={isCoreActive ? "url(#muscleActiveGrad)" : "#94a3b8"} />
          </g>
        </g>
      );
    };

    const renderMuscularHead = () => {
      // Anatomical profile head outline
      return (
        <g>
          {/* Neck cylinder */}
          <line x1={pts.neck.x} y1={pts.neck.y} x2={pts.head.x} y2={pts.head.y} stroke="url(#bodySkinGrad)" strokeWidth="9.5" strokeLinecap="round" />
          
          {/* Head Sphere */}
          <circle cx={pts.head.x} cy={pts.head.y} r="8" fill="url(#bodySkinGrad)" stroke={isDarkTheme ? "#1e293b" : "#475569"} strokeWidth="1" />
          
          {/* Hair cap/shadow details */}
          <path d={`M ${pts.head.x - 7.5},${pts.head.y - 2} C ${pts.head.x - 5},${pts.head.y - 8} ${pts.head.x + 5},${pts.head.y - 8} ${pts.head.x + 7.5},${pts.head.y - 2} Z`} fill={isDarkTheme ? "#18181b" : "#475569"} />
          
          {/* Jawline definition */}
          <path d={`M ${pts.head.x - 4},${pts.head.y + 4} Q ${pts.head.x},${pts.head.y + 8} ${pts.neck.x},${pts.neck.y}`} fill="none" stroke={isDarkTheme ? "#3f3f46" : "#cbd5e1"} strokeWidth="0.8" />
        </g>
      );
    };

    return (
      <g>
        {/* Draw background limbs */}
        {isFacingLeft ? renderLimbR() : renderLimbL()}

        {/* Draw main Torso core */}
        {renderMuscularTorso()}

        {/* Draw Head/Neck */}
        {renderMuscularHead()}

        {/* Draw foreground limbs */}
        {isFacingLeft ? renderLimbL() : renderLimbR()}

        {/* Render interactive joint hotspots */}
        {skeleton.cues.map((cue, idx) => {
          const cueProj = project3D(cue.pt, angle);
          return (
            <g key={idx} cursor="pointer" onClick={() => setActiveTooltip(cue)}>
              <circle
                cx={cueProj.x}
                cy={cueProj.y}
                r="7"
                fill="transparent"
                stroke={cue.type === "correct" ? G2 || G : "#ef4444"}
                strokeWidth="1.5"
                strokeDasharray="2,2"
                style={{
                  transformOrigin: `${cueProj.x}px ${cueProj.y}px`,
                  animation: "pulseJoint 1.5s infinite"
                }}
              />
              <circle
                cx={cueProj.x}
                cy={cueProj.y}
                r="3.5"
                fill={cue.type === "correct" ? G : "#ef4444"}
              />
            </g>
          );
        })}
      </g>
    );
  };

  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      gap: 16,
      background: SURFACE2,
      border: `1px solid ${BORDER}`,
      borderRadius: 16,
      padding: 16,
      width: "100%"
    }}>
      {/* Tab Switcher and Rhythm Indicator */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", gap: 6, background: SURFACE, padding: 3, borderRadius: 8, border: `1px solid ${BORDER}` }}>
          <button
            onClick={() => { setViewMode("animation"); setActiveTooltip(null); }}
            style={{
              padding: "6px 12px",
              borderRadius: 6,
              background: viewMode === "animation" ? G : "transparent",
              color: viewMode === "animation" ? "#000" : MUTED,
              fontSize: 11,
              fontWeight: 800,
              cursor: "pointer",
              border: "none",
              transition: "all 0.2s"
            }}
          >
            🏃 Form Animation
          </button>
          <button
            onClick={() => { setViewMode("360"); setActiveTooltip(null); }}
            style={{
              padding: "6px 12px",
              borderRadius: 6,
              background: viewMode === "360" ? G : "transparent",
              color: viewMode === "360" ? "#000" : MUTED,
              fontSize: 11,
              fontWeight: 800,
              cursor: "pointer",
              border: "none",
              transition: "all 0.2s"
            }}
          >
            🔄 360 View
          </button>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{
            width: 8,
            height: 8,
            borderRadius: "50%",
            background: isConcentric ? G : "#f43f5e",
            boxShadow: `0 0 8px ${isConcentric ? G : "#f43f5e"}`
          }} />
          <span style={{ fontSize: 11, fontWeight: 700, color: TEXT, textTransform: "uppercase" }}>
            {isConcentric ? "Concentric: Squeeze" : "Eccentric: Stretch"}
          </span>
        </div>
      </div>

      {/* Main Canvas Box */}
      <div style={{
        position: "relative",
        height: 220,
        background: SURFACE,
        border: `1px solid ${BORDER}33`,
        borderRadius: 12,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden"
      }}>
        <div style={{ position: "relative", width: "100%", height: "100%" }}>
          <svg width="100%" height="100%" viewBox="0 0 180 200" style={{ display: "block" }}>
            {defs}
            {/* Draw Equipment / Gym Machines in 3D */}
            {skeleton.equipmentElements && skeleton.equipmentElements(cameraAngle)}
            {/* Render projected volumetric mannequin */}
            {renderMannequin3D(cameraAngle)}
          </svg>

          {/* Keyframes Style */}
          <style>
            {`
              @keyframes pulseJoint {
                0% { transform: scale(1); opacity: 0.9; }
                100% { transform: scale(1.8); opacity: 0; }
              }
            `}
          </style>

          {/* Active Tooltip Tip */}
          {activeTooltip && (
            <div style={{
              position: "absolute",
              bottom: 12,
              left: 12,
              right: 12,
              background: SURFACE2,
              border: `1px solid ${activeTooltip.type === "correct" ? G : "#ef4444"}88`,
              padding: "8px 12px",
              borderRadius: 8,
              boxShadow: "0 8px 16px rgba(0,0,0,0.3)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              zIndex: 10
            }}>
              <span style={{ fontSize: 11, color: TEXT, fontWeight: 700 }}>
                {activeTooltip.type === "correct" ? "💡 Cue: " : "⚠️ Avoid: "} {activeTooltip.text}
              </span>
              <button
                onClick={() => setActiveTooltip(null)}
                style={{
                  background: "none",
                  border: "none",
                  color: MUTED,
                  cursor: "pointer",
                  fontSize: 12,
                  fontWeight: "bold",
                  marginLeft: 8
                }}
              >
                ✕
              </button>
            </div>
          )}

          {!activeTooltip && (
            <div style={{
              position: "absolute",
              bottom: 8,
              left: "50%",
              transform: "translateX(-50%)",
              background: "rgba(0, 0, 0, 0.6)",
              padding: "4px 10px",
              borderRadius: 20,
              fontSize: 10,
              color: "#fff",
              pointerEvents: "none"
            }}>
              {viewMode === "360" ? "Rotating 360° Exercise Animation" : "Tap glowing indicators for Form Tips"}
            </div>
          )}
        </div>
      </div>

      {/* Target muscles info card */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, fontSize: 11 }}>
        <span style={{ color: MUTED, fontWeight: 700 }}>Active Muscles:</span>
        {primary.map(m => (
          <span key={m} style={{ background: "rgba(255, 126, 95, 0.15)", color: "#ff7e5f", padding: "2px 8px", borderRadius: 4, fontWeight: 800 }}>
            🔥 {m} (Primary)
          </span>
        ))}
        {secondary.map(m => (
          <span key={m} style={{ background: "rgba(249, 115, 22, 0.12)", color: "#f97316", padding: "2px 8px", borderRadius: 4, fontWeight: 700 }}>
            ⚡ {m} (Secondary)
          </span>
        ))}
      </div>
    </div>
  );
}
