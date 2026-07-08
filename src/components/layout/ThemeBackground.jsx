import { useEffect, useRef } from "react";
import { useTheme } from "../../context/ThemeContext";

export default function ThemeBackground() {
  const { EFFECT, G, G2 } = useTheme();
  const canvasRef = useRef(null);
  
  const isMobile = typeof window !== "undefined" && window.innerWidth < 768;

  useEffect(() => {
    if (isMobile || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let animationFrameId;

    // Handle canvas resizing
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    // --- 1. MATRIX DIGITAL RAIN EFFECT ---
    let matrixDrops = [];
    const initMatrix = () => {
      const columns = Math.floor(canvas.width / 20) + 1;
      matrixDrops = Array(columns).fill(0).map(() => Math.random() * -100);
    };
    initMatrix();

    const drawMatrix = () => {
      ctx.fillStyle = "rgba(7, 18, 11, 0.08)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = "#00FF95";
      ctx.font = "14px monospace";

      for (let i = 0; i < matrixDrops.length; i++) {
        const text = Math.random() > 0.5 ? "1" : "0";
        const x = i * 20;
        const y = matrixDrops[i] * 20;

        ctx.fillText(text, x, y);

        if (y > canvas.height && Math.random() > 0.975) {
          matrixDrops[i] = 0;
        }
        matrixDrops[i]++;
      }
    };

    // --- 2. COSMIC PARTICLES EFFECT ---
    const cosmicParticles = [];
    const initCosmic = () => {
      cosmicParticles.length = 0;
      for (let i = 0; i < 60; i++) {
        cosmicParticles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          radius: Math.random() * 1.5 + 0.5,
          color: Math.random() > 0.5 ? "rgba(157, 78, 221, 0.3)" : "rgba(255, 0, 212, 0.2)",
          speedX: (Math.random() - 0.5) * 0.15,
          speedY: (Math.random() - 0.5) * 0.15,
        });
      }
    };
    initCosmic();

    const drawCosmic = () => {
      ctx.fillStyle = "#0B0815";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Add a subtle glowing center halo
      const grad = ctx.createRadialGradient(canvas.width / 2, canvas.height / 2, 10, canvas.width / 2, canvas.height / 2, canvas.width / 1.5);
      grad.addColorStop(0, "rgba(30, 18, 51, 0.25)");
      grad.addColorStop(1, "rgba(11, 8, 21, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      for (let p of cosmicParticles) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = p.color;
        ctx.fill();
        ctx.shadowBlur = 0;

        p.x += p.speedX;
        p.y += p.speedY;

        if (p.x < 0 || p.x > canvas.width) p.speedX *= -1;
        if (p.y < 0 || p.y > canvas.height) p.speedY *= -1;
      }
    };

    // --- 3. GALAXY ULTRA NEBULA EFFECT ---
    const starParticles = [];
    const initGalaxy = () => {
      starParticles.length = 0;
      for (let i = 0; i < 90; i++) {
        starParticles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          size: Math.random() * 1.2 + 0.3,
          twinkleSpeed: Math.random() * 0.02 + 0.005,
          alpha: Math.random(),
          direction: Math.random() > 0.5 ? 1 : -1,
        });
      }
    };
    initGalaxy();

    const drawGalaxy = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Stars
      for (let s of starParticles) {
        s.alpha += s.twinkleSpeed * s.direction;
        if (s.alpha >= 1) {
          s.alpha = 1;
          s.direction = -1;
        } else if (s.alpha <= 0.1) {
          s.alpha = 0.1;
          s.direction = 1;
        }
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${s.alpha})`;
        ctx.fill();
      }
    };

    // --- 4. DIAMOND PARTICLES EFFECT ---
    const diamonds = [];
    const initDiamonds = () => {
      diamonds.length = 0;
      for (let i = 0; i < 40; i++) {
        diamonds.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          size: Math.random() * 6 + 3,
          angle: Math.random() * Math.PI * 2,
          spinSpeed: (Math.random() - 0.5) * 0.01,
          speedY: -Math.random() * 0.3 - 0.1,
          opacity: Math.random() * 0.4 + 0.2,
        });
      }
    };
    initDiamonds();

    const drawDiamonds = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let d of diamonds) {
        ctx.save();
        ctx.translate(d.x, d.y);
        ctx.rotate(d.angle);
        ctx.beginPath();
        ctx.moveTo(0, -d.size);
        ctx.lineTo(d.size / 1.5, 0);
        ctx.lineTo(0, d.size);
        ctx.lineTo(-d.size / 1.5, 0);
        ctx.closePath();
        ctx.fillStyle = `rgba(224, 242, 254, ${d.opacity})`;
        ctx.strokeStyle = `rgba(56, 189, 248, ${d.opacity * 1.5})`;
        ctx.lineWidth = 1;
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        d.angle += d.spinSpeed;
        d.y += d.speedY;

        if (d.y < -d.size) {
          d.y = canvas.height + d.size;
          d.x = Math.random() * canvas.width;
        }
      }
    };

    // --- 5. PHOENIX EMBER EFFECT ---
    const embers = [];
    const initEmbers = () => {
      embers.length = 0;
      for (let i = 0; i < 50; i++) {
        embers.push({
          x: Math.random() * canvas.width,
          y: canvas.height + Math.random() * 100,
          radius: Math.random() * 2 + 1,
          speedY: -Math.random() * 0.8 - 0.4,
          speedX: (Math.random() - 0.5) * 0.4,
          color: `rgba(255, ${Math.floor(Math.random() * 120 + 80)}, 0, ${Math.random() * 0.6 + 0.2})`,
        });
      }
    };
    initEmbers();

    const drawEmbers = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let e of embers) {
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.radius, 0, Math.PI * 2);
        ctx.fillStyle = e.color;
        ctx.shadowBlur = 8;
        ctx.shadowColor = e.color;
        ctx.fill();
        ctx.shadowBlur = 0;

        e.y += e.speedY;
        e.x += e.speedX;

        if (e.y < -10) {
          e.y = canvas.height + 10;
          e.x = Math.random() * canvas.width;
        }
      }
    };

    // --- 6. LIGHTNING FLASHES ENGINE ---
    let flashTrigger = 0;
    const drawLightning = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      flashTrigger++;

      if (flashTrigger > 200 && Math.random() > 0.985) {
        flashTrigger = 0;
        ctx.fillStyle = "rgba(0, 210, 255, 0.08)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // draw a quick line flash
        ctx.beginPath();
        ctx.moveTo(Math.random() * canvas.width, 0);
        ctx.lineTo(Math.random() * canvas.width, canvas.height);
        ctx.strokeStyle = "rgba(0, 210, 255, 0.25)";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    };

    // --- 7. ECLIPSE SHADOW ---
    const drawEclipse = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      // Soft background dust/stars
      ctx.fillStyle = "rgba(0, 0, 0, 0.95)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    };

    // --- MAIN TICK LOOP ---
    const tick = () => {
      if (EFFECT === "matrix") drawMatrix();
      else if (EFFECT === "cosmic") drawCosmic();
      else if (EFFECT === "galaxy") drawGalaxy();
      else if (EFFECT === "diamond") drawDiamonds();
      else if (EFFECT === "phoenix") drawEmbers();
      else if (EFFECT === "lightning") drawLightning();
      else if (EFFECT === "eclipse") drawEclipse();
      else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
      animationFrameId = requestAnimationFrame(tick);
    };

    // Re-initialize when canvas size or effect shifts
    if (EFFECT === "matrix") initMatrix();
    else if (EFFECT === "cosmic") initCosmic();
    else if (EFFECT === "galaxy") initGalaxy();
    else if (EFFECT === "diamond") initDiamonds();
    else if (EFFECT === "phoenix") initEmbers();

    tick();

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, [EFFECT]);

  // --- MOBILE FALLBACK LIGHTWEIGHT BACKGROUND ---
  if (isMobile) {
    return (
      <div style={{ position: "fixed", inset: 0, overflow: "hidden", zIndex: -2, pointerEvents: "none", background: "#0a0a0f" }}>
        <div style={{
          position: "absolute",
          top: "-20%",
          left: "50%",
          transform: "translateX(-50%)",
          width: "120vw",
          height: "60vh",
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(0, 255, 136, 0.05) 0%, rgba(0, 0, 0, 0) 70%)`,
          filter: "blur(70px)",
          pointerEvents: "none"
        }} />
      </div>
    );
  }

  // --- FLOATING BLOBS FOR AURORA GLASS ---
  if (EFFECT === "aurora") {
    return (
      <div style={{ position: "fixed", inset: 0, overflow: "hidden", zIndex: -2, pointerEvents: "none" }}>
        <div style={{
          position: "absolute",
          top: "-15%",
          left: "-10%",
          width: "50vw",
          height: "50vw",
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(0, 229, 255, 0.18) 0%, rgba(0, 0, 0, 0) 70%)`,
          filter: "blur(80px)",
          animation: "float-1 25s infinite ease-in-out alternate"
        }} />
        <div style={{
          position: "absolute",
          bottom: "-15%",
          right: "-10%",
          width: "55vw",
          height: "55vw",
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(123, 97, 255, 0.2) 0%, rgba(0, 0, 0, 0) 70%)`,
          filter: "blur(90px)",
          animation: "float-2 30s infinite ease-in-out alternate"
        }} />
        <div style={{
          position: "absolute",
          top: "30%",
          left: "40%",
          width: "40vw",
          height: "40vw",
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(0, 255, 212, 0.12) 0%, rgba(0, 0, 0, 0) 70%)`,
          filter: "blur(75px)",
          animation: "float-3 20s infinite ease-in-out alternate"
        }} />
        <style>{`
          @keyframes float-1 {
            0% { transform: translate(0, 0) scale(1); }
            100% { transform: translate(60px, 40px) scale(1.1); }
          }
          @keyframes float-2 {
            0% { transform: translate(0, 0) scale(1); }
            100% { transform: translate(-50px, -60px) scale(0.9); }
          }
          @keyframes float-3 {
            0% { transform: translate(0, 0) scale(1); }
            100% { transform: translate(-30px, 40px) scale(1.15); }
          }
        `}</style>
      </div>
    );
  }

  // --- NEBULA BACKGROUND + STARS FOR GALAXY ULTRA ---
  if (EFFECT === "galaxy") {
    return (
      <div style={{ position: "fixed", inset: 0, overflow: "hidden", zIndex: -2, pointerEvents: "none" }}>
        <div style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(circle at 30% 20%, #150930 0%, #05020C 70%)`,
          animation: "nebula-glow 40s infinite linear alternate"
        }} />
        <canvas ref={canvasRef} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
        <style>{`
          @keyframes nebula-glow {
            0% { background: radial-gradient(circle at 30% 20%, #150930 0%, #05020C 70%); }
            50% { background: radial-gradient(circle at 70% 60%, #20083B 0%, #03010A 75%); }
            100% { background: radial-gradient(circle at 40% 80%, #110526 0%, #05020C 65%); }
          }
        `}</style>
      </div>
    );
  }

  // --- ECLIPSE SOLEMN GLOW ---
  if (EFFECT === "eclipse") {
    return (
      <div style={{ position: "fixed", inset: 0, overflow: "hidden", zIndex: -2, pointerEvents: "none", background: "#000" }}>
        {/* Twinkling background stars */}
        <div style={{
          position: "absolute",
          top: "25%",
          left: "50%",
          width: "250px",
          height: "250px",
          transform: "translate(-50%, -50%)",
          borderRadius: "50%",
          boxShadow: `0 0 100px 30px rgba(124, 92, 255, 0.35)`,
          background: "#000",
          animation: "corona-pulse 10s infinite ease-in-out alternate"
        }} />
        <style>{`
          @keyframes corona-pulse {
            0% { transform: translate(-50%, -50%) scale(1); opacity: 0.95; }
            100% { transform: translate(-50%, -50%) scale(1.05); opacity: 0.8; }
          }
        `}</style>
      </div>
    );
  }

  // --- NEO TOKYO NEON RUNNING BORDERS & GRID ---
  if (EFFECT === "neotokyo") {
    return (
      <div style={{ position: "fixed", inset: 0, overflow: "hidden", zIndex: -2, pointerEvents: "none", background: "#050510" }}>
        {/* Animated grid lines */}
        <div style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `linear-gradient(${G}11 1px, transparent 1px), linear-gradient(90deg, ${G}11 1px, transparent 1px)`,
          backgroundSize: "60px 60px",
          transform: "perspective(500px) rotateX(60deg) translateY(-20%)",
          transformOrigin: "top center",
          opacity: 0.45,
          animation: "grid-move 12s infinite linear"
        }} />
        {/* Glowing backdrop spheres */}
        <div style={{
          position: "absolute",
          bottom: "-10%",
          left: "20%",
          width: "35vw",
          height: "35vw",
          borderRadius: "50%",
          background: `radial-gradient(circle, ${G2}1a 0%, transparent 70%)`,
          filter: "blur(60px)"
        }} />
        <div style={{
          position: "absolute",
          top: "-5%",
          right: "15%",
          width: "30vw",
          height: "30vw",
          borderRadius: "50%",
          background: `radial-gradient(circle, ${G}15 0%, transparent 70%)`,
          filter: "blur(50px)"
        }} />
        <style>{`
          @keyframes grid-move {
            0% { background-position: 0 0; }
            100% { background-position: 0 60px; }
          }
        `}</style>
      </div>
    );
  }

  // --- DEFAULT CANVAS FOR OTHER EFFECTS ---
  const showCanvas = ["matrix", "cosmic", "diamond", "phoenix", "lightning"].includes(EFFECT);

  if (showCanvas) {
    return (
      <canvas
        ref={canvasRef}
        style={{
          position: "fixed",
          inset: 0,
          width: "100%",
          height: "100%",
          zIndex: -2,
          pointerEvents: "none",
          background: "transparent",
        }}
      />
    );
  }

  return null;
}
