import { useState, useEffect } from "react";

export default function PwaInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [visible, setVisible] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    // Detect iOS and check if app is already running in standalone mode
    const iOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
    const isStandalone = window.navigator.standalone === true || window.matchMedia("(display-mode: standalone)").matches;

    setIsIOS(iOS);

    // If it's iOS and not already installed/standalone, show custom instructions
    if (iOS && !isStandalone) {
      // Show iOS prompt after a short delay (e.g. 3 seconds) so it's not intrusive immediately
      const timer = setTimeout(() => {
        // Check if user has previously dismissed the iOS prompt in this session
        const dismissed = sessionStorage.getItem("pwa-ios-dismissed");
        if (!dismissed) {
          setVisible(true);
        }
      }, 3000);
      return () => clearTimeout(timer);
    }

    // For Android / Chrome / Edge / Firefox (beforeinstallprompt support)
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setVisible(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setVisible(false);
    };

    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`PWA Install Choice: ${outcome}`);
    setDeferredPrompt(null);
    setVisible(false);
  };

  const handleDismiss = () => {
    if (isIOS) {
      sessionStorage.setItem("pwa-ios-dismissed", "true");
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      style={{
        position: "fixed",
        bottom: 85, // Float above mobile bottom navigation bar
        left: "50%",
        transform: "translateX(-50%)",
        width: "90%",
        maxWidth: 400,
        background: "rgba(16, 16, 24, 0.9)",
        backdropFilter: "blur(18px)",
        WebkitBackdropFilter: "blur(18px)",
        border: "1px solid rgba(0, 255, 136, 0.25)",
        borderRadius: 16,
        padding: "16px 20px",
        boxShadow: "0 12px 40px rgba(0, 255, 136, 0.15), 0 4px 16px rgba(0, 0, 0, 0.6)",
        zIndex: 99999,
        display: "flex",
        flexDirection: "column",
        gap: 12,
        animation: "pwaSlideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
      }}
    >
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes pwaSlideUp {
          from { transform: translate(-50%, 30px); opacity: 0; }
          to { transform: translate(-50%, 0); opacity: 1; }
        }
      `}} />
      
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{
          width: 44,
          height: 44,
          borderRadius: 12,
          background: "#0a0a0f",
          border: "1px solid rgba(0, 255, 136, 0.35)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 22,
          boxShadow: "inset 0 0 10px rgba(0, 255, 136, 0.1)"
        }}>
          🔥
        </div>
        <div style={{ flex: 1 }}>
          <h4 style={{ margin: 0, fontSize: 14, fontWeight: 800, color: "#fff", letterSpacing: "0.3px" }}>
            Install HabitOS App
          </h4>
          <p style={{ margin: "3px 0 0 0", fontSize: 11, color: "#a0a0b0", lineHeight: 1.45 }}>
            {isIOS 
              ? "Add HabitOS to your Home Screen for a premium full-screen experience." 
              : "Install HabitOS on your device for fast access and offline tracking."
            }
          </p>
        </div>
        <button
          onClick={handleDismiss}
          style={{
            background: "none",
            border: "none",
            color: "#5a5a7a",
            fontSize: 16,
            cursor: "pointer",
            padding: 4,
            fontWeight: "bold",
            lineHeight: 1
          }}
          aria-label="Close"
        >
          ✕
        </button>
      </div>

      {isIOS ? (
        // iOS Manual Share Instructions
        <div style={{ 
          background: "rgba(255, 255, 255, 0.03)", 
          border: "1px solid rgba(255,255,255,0.06)", 
          borderRadius: 10, 
          padding: "10px 14px", 
          fontSize: 11, 
          color: "#d0d0e0", 
          lineHeight: 1.6 
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
            <span>1. Tap the share button</span>
            <span style={{ fontSize: 14 }}>⎋</span>
          </div>
          <div>2. Scroll down and select <strong>"Add to Home Screen"</strong></div>
        </div>
      ) : (
        // Android / Desktop Programmatic Install Button
        <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
          <button
            onClick={handleDismiss}
            style={{
              flex: 1,
              padding: "9px 12px",
              background: "rgba(255, 255, 255, 0.05)",
              border: "1px solid rgba(255, 255, 255, 0.1)",
              borderRadius: 8,
              color: "#a0a0b0",
              fontSize: 12,
              fontWeight: 700,
              cursor: "pointer",
              transition: "all 0.2s"
            }}
          >
            Later
          </button>
          <button
            onClick={handleInstallClick}
            style={{
              flex: 2,
              padding: "9px 12px",
              background: "#00ff88",
              border: "none",
              borderRadius: 8,
              color: "#0a0a0f",
              fontSize: 12,
              fontWeight: 800,
              cursor: "pointer",
              boxShadow: "0 0 14px rgba(0, 255, 136, 0.4)",
              transition: "all 0.2s"
            }}
          >
            Install Now
          </button>
        </div>
      )}
    </div>
  );
}
