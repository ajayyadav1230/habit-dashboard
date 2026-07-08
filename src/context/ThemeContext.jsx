/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useEffect } from "react";

const ThemeContext = createContext();

export const THEME_SKINS = [
  {
    id: "default",
    name: "Obsidian Elite",
    desc: "Clean, professional, enterprise-grade Raycast & Linear style.",
    price: 0,
    rarity: "Common",
    tags: ["Default", "Matte Glass", "Modern"],
    config: {
      G: "#FFFFFF",
      G2: "#A5B4FC",
      BG: "#06070A",
      BG_GRADIENT: "radial-gradient(circle at top left, #0D1117 0%, transparent 45%), radial-gradient(circle at bottom right, #111827 0%, transparent 40%), #06070A",
      SURFACE: "rgba(13, 17, 23, 0.72)",
      SURFACE2: "rgba(22, 28, 45, 0.55)",
      BORDER: "rgba(255, 255, 255, 0.08)",
      BORDER_STYLE: "1px solid rgba(255, 255, 255, 0.08)",
      GLOW_COLOR: "#4F7DFF",
      GLOW_INTENSITY: "0 10px 40px rgba(79, 125, 255, 0.12)",
      CARD_STYLE: "glass",
      FONT_WEIGHT: "800",
      EFFECT: "none",
      CHART_COLORS: ["#4F7DFF", "#A5B4FC", "#38BDF8"],
      SUCCESS: "#10B981", WARNING: "#FBBF24", DANGER: "#EF4444"
    }
  },
  {
    id: "aurora",
    name: "Aurora Glass",
    desc: "Frosted glassmorphism with floating blue, purple and teal light blobs.",
    price: 500,
    rarity: "Rare",
    tags: ["Glassmorphism", "Animated", "macOS"],
    config: {
      G: "#00E5FF",
      G2: "#7B61FF",
      BG: "#050816",
      BG_GRADIENT: "radial-gradient(circle at top left, #1A1F4B 0%, transparent 35%), radial-gradient(circle at bottom right, #5A1E7B 0%, transparent 40%), #050816",
      SURFACE: "rgba(20, 24, 40, 0.35)",
      SURFACE2: "rgba(30, 35, 60, 0.25)",
      BORDER: "rgba(255, 255, 255, 0.12)",
      BORDER_STYLE: "1px solid rgba(255, 255, 255, 0.12)",
      GLOW_COLOR: "#7B61FF",
      GLOW_INTENSITY: "0 15px 50px rgba(123, 97, 255, 0.25)",
      CARD_STYLE: "glass",
      FONT_WEIGHT: "700",
      EFFECT: "aurora",
      CHART_COLORS: ["#7B61FF", "#00E5FF", "#EC4899"],
      SUCCESS: "#00E5FF", WARNING: "#FFD166", DANGER: "#FF2D55"
    }
  },
  {
    id: "titanium",
    name: "Midnight Titanium",
    desc: "Luxury minimal design inspired by Samsung One UI & Tesla.",
    price: 500,
    rarity: "Rare",
    tags: ["Minimalist", "Tesla-inspired", "Luxury"],
    config: {
      G: "#D6D6D6",
      G2: "#8E8E8E",
      BG: "#0A0A0A",
      BG_GRADIENT: "linear-gradient(180deg, #0A0A0A 0%, #121212 100%)",
      SURFACE: "#161616",
      SURFACE2: "#222222",
      BORDER: "#2D2D2D",
      BORDER_STYLE: "1px solid #2D2D2D",
      GLOW_COLOR: "#D6D6D6",
      GLOW_INTENSITY: "0 4px 20px rgba(214, 214, 214, 0.05)",
      CARD_STYLE: "solid",
      FONT_WEIGHT: "500",
      EFFECT: "none",
      CHART_COLORS: ["#D6D6D6", "#8E8E8E", "#4E4E4E"],
      SUCCESS: "#A3E635", WARNING: "#FACC15", DANGER: "#F87171"
    }
  },
  {
    id: "sapphire",
    name: "Royal Sapphire",
    desc: "Navy and gold combination inspired by Rolex and Mercedes.",
    price: 1200,
    rarity: "Epic",
    tags: ["Gold Borders", "Luxury", "Rolex"],
    config: {
      G: "#FFD166",
      G2: "#2F80FF",
      BG: "#081B33",
      BG_GRADIENT: "linear-gradient(135deg, #081B33 0%, #030D1A 100%)",
      SURFACE: "rgba(8, 27, 51, 0.85)",
      SURFACE2: "rgba(15, 45, 80, 0.7)",
      BORDER: "#FFD166",
      BORDER_STYLE: "1px solid rgba(255, 209, 102, 0.4)",
      GLOW_COLOR: "#FFD166",
      GLOW_INTENSITY: "0 10px 40px rgba(255, 209, 102, 0.15)",
      CARD_STYLE: "elevated",
      FONT_WEIGHT: "800",
      EFFECT: "none",
      CHART_COLORS: ["#FFD166", "#2F80FF", "#00E5FF"],
      SUCCESS: "#10B981", WARNING: "#FFD166", DANGER: "#EF4444"
    }
  },
  {
    id: "matrix",
    name: "Emerald Matrix",
    desc: "Tech enthusiast style with strong neon green vibes.",
    price: 1200,
    rarity: "Epic",
    tags: ["Neon Green", "Terminal", "Futuristic"],
    config: {
      G: "#00FF95",
      G2: "#0A321A",
      BG: "#07120B",
      BG_GRADIENT: "radial-gradient(circle at 50% 50%, #0C2E1A 0%, #07120B 100%)",
      SURFACE: "rgba(7, 18, 11, 0.85)",
      SURFACE2: "rgba(10, 30, 18, 0.7)",
      BORDER: "rgba(0, 255, 149, 0.2)",
      BORDER_STYLE: "1px solid rgba(0, 255, 149, 0.2)",
      GLOW_COLOR: "#00FF95",
      GLOW_INTENSITY: "0 10px 35px rgba(0, 255, 149, 0.25)",
      CARD_STYLE: "glass",
      FONT_WEIGHT: "700",
      EFFECT: "matrix",
      CHART_COLORS: ["#00FF95", "#0E5A2D", "#34D399"],
      SUCCESS: "#00FF95", WARNING: "#FBBF24", DANGER: "#F87171"
    }
  },
  {
    id: "crimson",
    name: "Crimson Velocity",
    desc: "Asus ROG & Ferrari inspired layout with red and orange colors.",
    price: 500,
    rarity: "Rare",
    tags: ["Gaming", "High Contrast", "Ferrari-vibe"],
    config: {
      G: "#FF3B5C",
      G2: "#FF8A00",
      BG: "#0D0808",
      BG_GRADIENT: "linear-gradient(135deg, #0D0808 0%, #1A0D0D 100%)",
      SURFACE: "#181010",
      SURFACE2: "#241818",
      BORDER: "#362222",
      BORDER_STYLE: "1px solid #362222",
      GLOW_COLOR: "#FF3B5C",
      GLOW_INTENSITY: "0 8px 30px rgba(255, 59, 92, 0.2)",
      CARD_STYLE: "solid",
      FONT_WEIGHT: "800",
      EFFECT: "none",
      CHART_COLORS: ["#FF3B5C", "#FF8A00", "#EF4444"],
      SUCCESS: "#10B981", WARNING: "#FF8A00", DANGER: "#FF3B5C"
    }
  },
  {
    id: "cosmic",
    name: "Cosmic Purple",
    desc: "Outer space deep purple theme with pink nebulae.",
    price: 1200,
    rarity: "Epic",
    tags: ["Galaxy", "Glassmorphism", "Deep Space"],
    config: {
      G: "#9D4EDD",
      G2: "#FF00D4",
      BG: "#0B0815",
      BG_GRADIENT: "radial-gradient(circle at 10% 20%, #1E1233 0%, #0B0815 100%)",
      SURFACE: "rgba(18, 12, 35, 0.72)",
      SURFACE2: "rgba(28, 18, 55, 0.55)",
      BORDER: "rgba(255, 0, 212, 0.1)",
      BORDER_STYLE: "1px solid rgba(255, 0, 212, 0.1)",
      GLOW_COLOR: "#9D4EDD",
      GLOW_INTENSITY: "0 12px 45px rgba(157, 78, 221, 0.2)",
      CARD_STYLE: "glass",
      FONT_WEIGHT: "700",
      EFFECT: "cosmic",
      CHART_COLORS: ["#9D4EDD", "#FF00D4", "#F472B6"],
      SUCCESS: "#34D399", WARNING: "#FBBF24", DANGER: "#F43F5E"
    }
  },
  {
    id: "arctic",
    name: "Arctic Ice",
    desc: "Clean Apple-like interface with heavy frosted blue blur.",
    price: 500,
    rarity: "Rare",
    tags: ["Apple-vibe", "Glassmorphism", "Clean"],
    config: {
      G: "#5AC8FA",
      G2: "#FFFFFF",
      BG: "#0B1220",
      BG_GRADIENT: "radial-gradient(circle at 90% 10%, #15263F 0%, #0B1220 100%)",
      SURFACE: "rgba(25, 35, 55, 0.65)",
      SURFACE2: "rgba(40, 55, 80, 0.45)",
      BORDER: "rgba(255, 255, 255, 0.15)",
      BORDER_STYLE: "1px solid rgba(255, 255, 255, 0.15)",
      GLOW_COLOR: "#5AC8FA",
      GLOW_INTENSITY: "0 10px 40px rgba(90, 200, 250, 0.15)",
      CARD_STYLE: "glass",
      FONT_WEIGHT: "700",
      EFFECT: "none",
      CHART_COLORS: ["#5AC8FA", "#38BDF8", "#FFFFFF"],
      SUCCESS: "#34D399", WARNING: "#FBBF24", DANGER: "#F43F5E"
    }
  },
  {
    id: "golden",
    name: "Golden Empire",
    desc: "Rich, elegant bronze and gold accents.",
    price: 500,
    rarity: "Rare",
    tags: ["Bronze", "Luxury", "Elegant"],
    config: {
      G: "#F4C542",
      G2: "#CD7F32",
      BG: "#0A0906",
      BG_GRADIENT: "linear-gradient(135deg, #0A0906 0%, #17150F 100%)",
      SURFACE: "#14120C",
      SURFACE2: "#201C13",
      BORDER: "#363020",
      BORDER_STYLE: "1px solid #363020",
      GLOW_COLOR: "#F4C542",
      GLOW_INTENSITY: "0 8px 30px rgba(244, 197, 66, 0.15)",
      CARD_STYLE: "elevated",
      FONT_WEIGHT: "800",
      EFFECT: "none",
      CHART_COLORS: ["#F4C542", "#CD7F32", "#F59E0B"],
      SUCCESS: "#10B981", WARNING: "#F4C542", DANGER: "#EF4444"
    }
  },
  {
    id: "neotokyo",
    name: "Neo Tokyo",
    desc: "Tasteful Cyberpunk style with animated neon borders.",
    price: 1200,
    rarity: "Epic",
    tags: ["Cyberpunk", "Animated borders", "Tokyo-vibe"],
    config: {
      G: "#00F5FF",
      G2: "#FF00D4",
      BG: "#050510",
      BG_GRADIENT: "radial-gradient(circle at top left, #100C2A 0%, #050510 100%)",
      SURFACE: "rgba(10, 10, 28, 0.8)",
      SURFACE2: "rgba(20, 20, 48, 0.6)",
      BORDER: "rgba(0, 245, 255, 0.2)",
      BORDER_STYLE: "1px solid rgba(0, 245, 255, 0.2)",
      GLOW_COLOR: "#00F5FF",
      GLOW_INTENSITY: "0 10px 40px rgba(0, 245, 255, 0.3)",
      CARD_STYLE: "glass",
      FONT_WEIGHT: "900",
      EFFECT: "neotokyo",
      CHART_COLORS: ["#00F5FF", "#FF00D4", "#7C5CFF"],
      SUCCESS: "#00F5FF", WARNING: "#FFD166", DANGER: "#FF00D4"
    }
  },
  {
    id: "forest",
    name: "Forest Zen",
    desc: "Natural, calm, sage meditation experience.",
    price: 0,
    rarity: "Common",
    tags: ["Calming", "Nature", "Sage"],
    config: {
      G: "#3DDC84",
      G2: "#8FBC8F",
      BG: "#08140E",
      BG_GRADIENT: "linear-gradient(180deg, #08140E 0%, #0F261B 100%)",
      SURFACE: "#0E241A",
      SURFACE2: "#163526",
      BORDER: "#204E38",
      BORDER_STYLE: "1px solid #204E38",
      GLOW_COLOR: "#3DDC84",
      GLOW_INTENSITY: "0 4px 20px rgba(61, 220, 132, 0.1)",
      CARD_STYLE: "solid",
      FONT_WEIGHT: "400",
      EFFECT: "none",
      CHART_COLORS: ["#3DDC84", "#8FBC8F", "#2E8B57"],
      SUCCESS: "#3DDC84", WARNING: "#FBBF24", DANGER: "#EF4444"
    }
  },
  {
    id: "sunset",
    name: "Sunset Horizon",
    desc: "Warm glowing oranges and pinks.",
    price: 0,
    rarity: "Common",
    tags: ["Warm", "Gradient", "Calm"],
    config: {
      G: "#FF5E36",
      G2: "#FF2D55",
      BG: "#140C08",
      BG_GRADIENT: "radial-gradient(circle at top left, #361710 0%, #140C08 100%)",
      SURFACE: "rgba(30, 18, 12, 0.8)",
      SURFACE2: "rgba(45, 28, 18, 0.6)",
      BORDER: "rgba(255, 94, 54, 0.15)",
      BORDER_STYLE: "1px solid rgba(255, 94, 54, 0.15)",
      GLOW_COLOR: "#FF5E36",
      GLOW_INTENSITY: "0 8px 30px rgba(255, 94, 54, 0.2)",
      CARD_STYLE: "glass",
      FONT_WEIGHT: "700",
      EFFECT: "none",
      CHART_COLORS: ["#FF5E36", "#FF2D55", "#FF9500"],
      SUCCESS: "#34D399", WARNING: "#FF9500", DANGER: "#FF2D55"
    }
  },
  {
    id: "diamond",
    name: "Diamond Elite",
    desc: "Legendary animated glass with diamond particles.",
    price: 5000,
    rarity: "Legendary",
    tags: ["Animated", "Particles", "Diamond Glass"],
    config: {
      G: "#E0F2FE",
      G2: "#38BDF8",
      BG: "#0E1525",
      BG_GRADIENT: "radial-gradient(circle at 10% 20%, #1E293B 0%, #0E1525 100%)",
      SURFACE: "rgba(20, 30, 50, 0.72)",
      SURFACE2: "rgba(30, 45, 75, 0.55)",
      BORDER: "rgba(56, 189, 248, 0.3)",
      BORDER_STYLE: "1px solid rgba(56, 189, 248, 0.3)",
      GLOW_COLOR: "#38BDF8",
      GLOW_INTENSITY: "0 15px 50px rgba(56, 189, 248, 0.35)",
      CARD_STYLE: "glass",
      FONT_WEIGHT: "900",
      EFFECT: "diamond",
      CHART_COLORS: ["#38BDF8", "#E0F2FE", "#0284C7"],
      SUCCESS: "#34D399", WARNING: "#FBBF24", DANGER: "#EF4444"
    }
  },
  {
    id: "phoenix",
    name: "Phoenix",
    desc: "Unleash the fire with animated embers and custom fire glow.",
    price: 8000,
    rarity: "Legendary",
    tags: ["Animated", "Fire glow", "Heat-signature"],
    config: {
      G: "#FF6B00",
      G2: "#FF0000",
      BG: "#120606",
      BG_GRADIENT: "radial-gradient(circle at 50% 50%, #300C0C 0%, #120606 100%)",
      SURFACE: "rgba(35, 12, 12, 0.8)",
      SURFACE2: "rgba(50, 18, 18, 0.6)",
      BORDER: "rgba(255, 107, 0, 0.3)",
      BORDER_STYLE: "1px solid rgba(255, 107, 0, 0.3)",
      GLOW_COLOR: "#FF6B00",
      GLOW_INTENSITY: "0 15px 50px rgba(255, 107, 0, 0.4)",
      CARD_STYLE: "glass",
      FONT_WEIGHT: "900",
      EFFECT: "phoenix",
      CHART_COLORS: ["#FF6B00", "#FF0000", "#F59E0B"],
      SUCCESS: "#A3E635", WARNING: "#FACC15", DANGER: "#FF0000"
    }
  },
  {
    id: "galaxy",
    name: "Galaxy Ultra",
    desc: "Legendary nebula background moving in space with twinkling stars.",
    price: 10000,
    rarity: "Legendary",
    tags: ["Particles", "Nebula", "Starry Sky"],
    config: {
      G: "#8B5CF6",
      G2: "#EC4899",
      BG: "#05020C",
      BG_GRADIENT: "radial-gradient(circle at 50% 50%, #1A0D3C 0%, #05020C 100%)",
      SURFACE: "rgba(15, 8, 30, 0.75)",
      SURFACE2: "rgba(25, 12, 50, 0.55)",
      BORDER: "rgba(236, 72, 153, 0.25)",
      BORDER_STYLE: "1px solid rgba(236, 72, 153, 0.25)",
      GLOW_COLOR: "#8B5CF6",
      GLOW_INTENSITY: "0 15px 55px rgba(139, 92, 246, 0.35)",
      CARD_STYLE: "glass",
      FONT_WEIGHT: "900",
      EFFECT: "galaxy",
      CHART_COLORS: ["#8B5CF6", "#EC4899", "#D946EF"],
      SUCCESS: "#10B981", WARNING: "#FBBF24", DANGER: "#EC4899"
    }
  },
  {
    id: "lightning",
    name: "Lightning Storm",
    desc: "Legendary energy storm with blue running neon electricity pulses.",
    price: 12000,
    rarity: "Legendary",
    tags: ["Electric", "Energy pulses", "Strobe glow"],
    config: {
      G: "#00D2FF",
      G2: "#0045FF",
      BG: "#030B1A",
      BG_GRADIENT: "radial-gradient(circle at bottom left, #0D2045 0%, #030B1A 100%)",
      SURFACE: "rgba(8, 25, 55, 0.75)",
      SURFACE2: "rgba(15, 45, 95, 0.55)",
      BORDER: "rgba(0, 210, 255, 0.3)",
      BORDER_STYLE: "1px solid rgba(0, 210, 255, 0.3)",
      GLOW_COLOR: "#00D2FF",
      GLOW_INTENSITY: "0 15px 50px rgba(0, 210, 255, 0.4)",
      CARD_STYLE: "glass",
      FONT_WEIGHT: "900",
      EFFECT: "lightning",
      CHART_COLORS: ["#00D2FF", "#0045FF", "#60A5FA"],
      SUCCESS: "#00D2FF", WARNING: "#FFD166", DANGER: "#FF007F"
    }
  },
  {
    id: "eclipse",
    name: "Eclipse",
    desc: "Mythic AMOLED black layout with a glowing dark solar corona halo.",
    price: 15000,
    rarity: "Mythic",
    tags: ["AMOLED Black", "Halo glow", "Twinkling"],
    config: {
      G: "#111111",
      G2: "#7C5CFF",
      BG: "#000000",
      BG_GRADIENT: "radial-gradient(circle at 50% 50%, #15082E 0%, #000000 100%)",
      SURFACE: "rgba(10, 5, 20, 0.85)",
      SURFACE2: "rgba(20, 10, 40, 0.65)",
      BORDER: "rgba(124, 92, 255, 0.2)",
      BORDER_STYLE: "1px solid rgba(124, 92, 255, 0.2)",
      GLOW_COLOR: "#7C5CFF",
      GLOW_INTENSITY: "0 20px 60px rgba(124, 92, 255, 0.4)",
      CARD_STYLE: "glass",
      FONT_WEIGHT: "900",
      EFFECT: "eclipse",
      CHART_COLORS: ["#7C5CFF", "#A5B4FC", "#312E81"],
      SUCCESS: "#10B981", WARNING: "#F59E0B", DANGER: "#EF4444"
    }
  }
];

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "dark");
  const [activeThemeSkin, setActiveThemeSkin] = useState("default");
  const [previewThemeSkin, setPreviewThemeSkin] = useState(null);

  useEffect(() => {
    localStorage.setItem("theme", theme);
  }, [theme]);

  // Compute theme tokens reactively based on activeThemeSkin or previewThemeSkin
  const activeSkinId = previewThemeSkin || activeThemeSkin;
  const activeSkin = THEME_SKINS.find(s => s.id === activeSkinId) || THEME_SKINS[0];
  const { config } = activeSkin;

  // Destructure config variables
  const G = config.G;
  const G2 = config.G2;
  const BG = config.BG;
  const BG_GRADIENT = config.BG_GRADIENT;
  const SURFACE = config.SURFACE;
  const SURFACE2 = config.SURFACE2;
  const BORDER = config.BORDER;
  const BORDER_STYLE = config.BORDER_STYLE;
  const GLOW_COLOR = config.GLOW_COLOR;
  const GLOW_INTENSITY = config.GLOW_INTENSITY;
  const CARD_STYLE = config.CARD_STYLE;
  const FONT_WEIGHT = config.FONT_WEIGHT;
  const EFFECT = config.EFFECT;
  const CHART_COLORS = config.CHART_COLORS;
  const SUCCESS = config.SUCCESS;
  const WARNING = config.WARNING;
  const DANGER = config.DANGER;

  // General text and muted colors
  const TEXT = "#f8fafc";
  const MUTED = "#94a3b8";

  // Apply custom CSS custom properties to the document element style
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--theme-bg-color", BG);
    root.style.setProperty("--theme-bg-gradient", BG_GRADIENT);
    root.style.setProperty("--theme-surface", SURFACE);
    root.style.setProperty("--theme-surface2", SURFACE2);
    root.style.setProperty("--theme-border", BORDER);
    root.style.setProperty("--theme-border-style", BORDER_STYLE);
    root.style.setProperty("--theme-glow-color", GLOW_COLOR);
    root.style.setProperty("--theme-glow-intensity", GLOW_INTENSITY);
    root.style.setProperty("--theme-font-weight", FONT_WEIGHT);
    root.style.setProperty("--theme-g", G);
    root.style.setProperty("--theme-g2", G2);

    if (EFFECT !== "none") {
      root.style.setProperty("--theme-shell-bg", "none");
    } else {
      root.style.removeProperty("--theme-shell-bg");
    }
  }, [activeSkinId, BG, BG_GRADIENT, SURFACE, SURFACE2, BORDER, BORDER_STYLE, GLOW_COLOR, GLOW_INTENSITY, FONT_WEIGHT, EFFECT, G, G2]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
        activeThemeSkin,
        setActiveThemeSkin,
        previewThemeSkin,
        setPreviewThemeSkin,
        G,
        G2,
        BG,
        BG_GRADIENT,
        SURFACE,
        SURFACE2,
        BORDER,
        BORDER_STYLE,
        GLOW_COLOR,
        GLOW_INTENSITY,
        CARD_STYLE,
        FONT_WEIGHT,
        EFFECT,
        CHART_COLORS,
        SUCCESS,
        WARNING,
        DANGER,
        TEXT,
        MUTED
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
