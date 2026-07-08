import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { useUser } from "../../context/UserContext";
import { useLocation } from "react-router-dom";
import { t } from "../../lib/i18n";

const ROUTE_KEYS = {
  "/dashboard": "dashboard",
  "/planner": "planner",
  "/habits": "habits",
  "/fitness": "fitness",
  "/ai-coach": "ai_coach",
  "/goalpilot": "goalpilot",
  "/social": "social",
  "/shop": "shop"
};

export default function Navbar({ sidebarOpen, setSidebarOpen }) {
  const { theme, setTheme, BORDER, TEXT, MUTED } = useTheme();
  const { user, signOut } = useAuth();
  const { profileName, xp, languageCode } = useUser();
  const location = useLocation();

  const activeKey = ROUTE_KEYS[location.pathname] || "dashboard";
  const activeLabel = t(activeKey, languageCode);

  const getGreeting = () => {
    const hour = new Date().getHours();
    
    let text;
    let emoji;
    
    const isHindi = languageCode === "hi";
    const isSpanish = languageCode === "es";
    const isGerman = languageCode === "de";
    const isFrench = languageCode === "fr";
    const isPortuguese = languageCode === "pt";
    const isChinese = languageCode === "zh";
    const isJapanese = languageCode === "ja";
    const isArabic = languageCode === "ar";
    const isRussian = languageCode === "ru";

    if (hour >= 5 && hour < 12) {
      emoji = "☀️";
      if (isHindi) text = "सुप्रभात";
      else if (isSpanish) text = "Buenos Días";
      else if (isGerman) text = "Guten Morgen";
      else if (isFrench) text = "Bon Matin";
      else if (isPortuguese) text = "Bom Dia";
      else if (isChinese) text = "早上好";
      else if (isJapanese) text = "おはようございます";
      else if (isArabic) text = "صباح الخير";
      else if (isRussian) text = "Доброе утро";
      else text = "Good Morning";
    } else if (hour >= 12 && hour < 17) {
      emoji = "🌤️";
      if (isHindi) text = "नमस्कार";
      else if (isSpanish) text = "Buenas Tardes";
      else if (isGerman) text = "Guten Tag";
      else if (isFrench) text = "Bon Après-midi";
      else if (isPortuguese) text = "Boa Tarde";
      else if (isChinese) text = "下午好";
      else if (isJapanese) text = "こんにちは";
      else if (isArabic) text = "مساء الخير";
      else if (isRussian) text = "Добрый день";
      else text = "Good Afternoon";
    } else if (hour >= 17 && hour < 21) {
      emoji = "🌆";
      if (isHindi) text = "शुभ संध्या";
      else if (isSpanish) text = "Buenas Noches";
      else if (isGerman) text = "Guten Abend";
      else if (isFrench) text = "Bonsoir";
      else if (isPortuguese) text = "Boa Noite";
      else if (isChinese) text = "晚上好";
      else if (isJapanese) text = "こんばんは";
      else if (isArabic) text = "مساء الخير";
      else if (isRussian) text = "Добрый вечер";
      else text = "Good Evening";
    } else {
      emoji = "🌙";
      if (isHindi) text = "शुभ रात्रि";
      else if (isSpanish) text = "Buenas Noches";
      else if (isGerman) text = "Gute Nacht";
      else if (isFrench) text = "Bonne Nuit";
      else if (isPortuguese) text = "Boa Noite";
      else if (isChinese) text = "晚安";
      else if (isJapanese) text = "おやすみなさい";
      else if (isArabic) text = "تصبح على خير";
      else if (isRussian) text = "Доброй ночи";
      else text = "Good Night";
    }
    return { text, emoji };
  };
  const greeting = getGreeting();

  return (
    <header
      style={{
        padding: "0 0 20px 0",
        borderBottom: `1px solid ${BORDER}44`,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: 16,
        marginBottom: 20,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          style={{
            display: "none",
            background: "none",
            border: "none",
            color: TEXT,
            fontSize: 20,
            cursor: "pointer",
          }}
          className="menu-btn"
        >
          ☰
        </button>
        <div>
          <h1 style={{ fontSize: 17, fontWeight: 700 }}>
            {greeting.text}, {profileName || "User"}! {greeting.emoji}
          </h1>
          <p style={{ fontSize: 11, color: MUTED }}>
            {activeLabel} · {new Date().toLocaleDateString("en", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>
      </div>
      <div className="top-actions" style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
        <span
          style={{
            fontSize: 12,
            fontWeight: 700,
            color: MUTED,
            background: `rgba(255, 255, 255, 0.03)`,
            padding: "6px 12px",
            borderRadius: 8,
            border: `1px solid ${BORDER}44`
          }}
        >
          ✨ {xp} XP
        </span>
        <button
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          style={{
            padding: "8px 14px",
            borderRadius: 8,
            border: `1px solid ${BORDER}`,
            background: "transparent",
            color: MUTED,
            cursor: "pointer",
            fontSize: 12,
            fontWeight: 500,
            transition: "all 0.15s",
          }}
        >
          {theme === "dark" ? "☀️ Light" : "🌙 Dark"}
        </button>
        {user && (
          <button
            onClick={signOut}
            style={{
              padding: "8px 14px",
              borderRadius: 8,
              border: "none",
              background: "#ef444415",
              color: "#ef4444",
              cursor: "pointer",
              fontSize: 12,
              fontWeight: 600,
              transition: "all 0.15s",
            }}
          >
            Logout
          </button>
        )}
      </div>
    </header>
  );
}
