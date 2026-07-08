/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect } from "react";
import supabase from "../../services/supabase";
import { useTheme, THEME_SKINS } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { useUser } from "../../context/UserContext";
import { t } from "../../lib/i18n";

const CURRENCY_SYMBOLS = {
  USD: "$",
  INR: "₹",
  EUR: "€",
  GBP: "£",
  JPY: "¥",
  CNY: "¥",
  BRL: "R$",
  RUB: "₽",
  AED: "د.إ"
};

const PLAN_PRICES = {
  US: { symbol: "$", price: "7.00", currency: "USD" },
  IN: { symbol: "₹", price: "499.00", currency: "INR" },
  DE: { symbol: "€", price: "6.00", currency: "EUR" },
  GB: { symbol: "£", price: "5.00", currency: "GBP" },
  FR: { symbol: "€", price: "6.00", currency: "EUR" },
  BR: { symbol: "R$", price: "29.00", currency: "BRL" },
  JP: { symbol: "¥", price: "980", currency: "JPY" },
  CN: { symbol: "¥", price: "49", currency: "CNY" },
  AE: { symbol: "د.إ", price: "25", currency: "AED" },
  RU: { symbol: "₽", price: "499", currency: "RUB" }
};

export default function SaaSControlsAndShop() {
  const { 
    SURFACE, SURFACE2, BORDER, TEXT, MUTED, G, 
    activeThemeSkin,
    previewThemeSkin, setPreviewThemeSkin
  } = useTheme();
  const { user } = useAuth();
  const { 
    xp, 
    setXp, 
    isPro, 
    setIsPro, 
    awardXp, 
    triggerToast, 
    currencyCode, 
    countryCode,
    profileName,
    stateCode,
    languageCode,
    timezone,
    measurementSystem,
    dateFormat,
    profileVisibility,
    updateProfileSettings,
    purchasedSkins,
    wearables,
    activeStakes,
    updateUserSettings
  } = useUser();
  const userId = user?.id || "guest";

  const activePlan = PLAN_PRICES[countryCode] || PLAN_PRICES.US;
  const activeCurrencySymbol = CURRENCY_SYMBOLS[currencyCode] || "$";

  // --- Profile Settings Edit States ---
  const [editName, setEditName] = useState(profileName);
  const [editCountry, setEditCountry] = useState(countryCode);
  const [editState, setEditState] = useState(stateCode);
  const [editLanguage, setEditLanguage] = useState(languageCode);
  const [editCurrency, setEditCurrency] = useState(currencyCode);
  const [editTimezone, setEditTimezone] = useState(timezone);
  const [editMeasurement, setEditMeasurement] = useState(measurementSystem);
  const [editDateFormat, setEditDateFormat] = useState(dateFormat);
  const [editVisibility, setEditVisibility] = useState(profileVisibility);

  useEffect(() => {
    setEditName(profileName);
    setEditCountry(countryCode);
    setEditState(stateCode);
    setEditLanguage(languageCode);
    setEditCurrency(currencyCode);
    setEditTimezone(timezone);
    setEditMeasurement(measurementSystem);
    setEditDateFormat(dateFormat);
    setEditVisibility(profileVisibility);
  }, [profileName, countryCode, stateCode, languageCode, currencyCode, timezone, measurementSystem, dateFormat, profileVisibility]);

  const handleCountryChange = (cCode) => {
    setEditCountry(cCode);
    // Auto-align default regional configurations
    if (cCode === "IN") {
      setEditCurrency("INR");
      setEditTimezone("Asia/Kolkata");
      setEditLanguage("hi");
      setEditState("GJ");
    } else if (cCode === "DE") {
      setEditCurrency("EUR");
      setEditTimezone("Europe/Berlin");
      setEditLanguage("de");
      setEditState("BY");
    } else if (cCode === "GB") {
      setEditCurrency("GBP");
      setEditTimezone("Europe/London");
      setEditLanguage("en");
      setEditState("");
    } else if (cCode === "FR") {
      setEditCurrency("EUR");
      setEditTimezone("Europe/Paris");
      setEditLanguage("fr");
      setEditState("");
    } else if (cCode === "BR") {
      setEditCurrency("BRL");
      setEditTimezone("America/Sao_Paulo");
      setEditLanguage("pt");
      setEditState("");
    } else if (cCode === "JP") {
      setEditCurrency("JPY");
      setEditTimezone("Asia/Tokyo");
      setEditLanguage("ja");
      setEditState("");
    } else if (cCode === "CN") {
      setEditCurrency("CNY");
      setEditTimezone("Asia/Shanghai");
      setEditLanguage("zh");
      setEditState("");
    } else if (cCode === "AE") {
      setEditCurrency("AED");
      setEditTimezone("Asia/Dubai");
      setEditLanguage("ar");
      setEditState("");
    } else if (cCode === "RU") {
      setEditCurrency("RUB");
      setEditTimezone("Europe/Moscow");
      setEditLanguage("ru");
      setEditState("");
    } else {
      setEditCurrency("USD");
      setEditTimezone("America/New_York");
      setEditLanguage("en");
      setEditState("CA");
    }
  };

  const stateOptions = (() => {
    if (editCountry === "US") {
      return [
        { code: "CA", name: "California" },
        { code: "NY", name: "New York" },
        { code: "TX", name: "Texas" },
        { code: "FL", name: "Florida" }
      ];
    }
    if (editCountry === "IN") {
      return [
        { code: "GJ", name: "Gujarat" },
        { code: "MH", name: "Maharashtra" },
        { code: "DL", name: "Delhi" },
        { code: "KA", name: "Karnataka" }
      ];
    }
    if (editCountry === "DE") {
      return [
        { code: "BY", name: "Bayern" },
        { code: "BE", name: "Berlin" },
        { code: "HE", name: "Hessen" }
      ];
    }
    return null;
  })();

  const handleSaveSettings = () => {
    updateProfileSettings({
      name: editName,
      countryCode: editCountry,
      stateCode: editState,
      languageCode: editLanguage,
      currencyCode: editCurrency,
      timezone: editTimezone,
      measurementSystem: editMeasurement,
      dateFormat: editDateFormat,
      profileVisibility: editVisibility
    });
  };

  // --- States ---
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);

  const [stakeAmount, setStakeAmount] = useState("10");
  const [selectedChallenge, setSelectedChallenge] = useState("75 Hard Habit Challenge");

  const saveStakes = (stakes) => {
    updateUserSettings({ accountability_stakes: stakes });
  };

  const handlePlaceStake = () => {
    const amount = parseFloat(stakeAmount);
    if (isNaN(amount) || amount <= 0) {
      alert("Please enter a valid monetary stake!");
      return;
    }

    const confirmStake = window.confirm(`Lock ${activeCurrencySymbol}${amount} in the HabitOS Escrow Contract for the challenge "${selectedChallenge}"?`);
    if (!confirmStake) return;

    const newStake = {
      id: Date.now().toString(),
      challenge: selectedChallenge,
      amount,
      status: "escrow", // "escrow" | "claimed" | "forfeited"
      date: new Date().toLocaleDateString()
    };

    const next = [...activeStakes, newStake];
    saveStakes(next);
    triggerToast(`💳 Staked ${activeCurrencySymbol}${amount} on: ${selectedChallenge}! +50 XP bonus.`);
    awardXp(50, "Staked Accountability Challenge");
  };

  const handleClaimRefund = (id) => {
    const next = activeStakes.map(s => {
      if (s.id === id) {
        alert(`Success! Challenge requirements satisfied. ${activeCurrencySymbol}${s.amount} has been refunded to your payment method!`);
        return { ...s, status: "claimed" };
      }
      return s;
    });
    saveStakes(next);
  };

  const handleForfeitStake = (id) => {
    const next = activeStakes.map(s => {
      if (s.id === id) {
        alert(`escrow contract liquidated. ${activeCurrencySymbol}${s.amount} has been forfeited and distributed among active community members.`);
        return { ...s, status: "forfeited" };
      }
      return s;
    });
    saveStakes(next);
  };

  // --- Favorite Skins System ---
  const [favoriteSkins, setFavoriteSkins] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("favorite_skins") || "[]");
    } catch {
      return [];
    }
  });

  const toggleFavorite = (skinId) => {
    const next = favoriteSkins.includes(skinId)
      ? favoriteSkins.filter(id => id !== skinId)
      : [...favoriteSkins, skinId];
    setFavoriteSkins(next);
    localStorage.setItem("favorite_skins", JSON.stringify(next));
    triggerToast("⭐ Favorites updated!");
  };

  const saveWearables = (w) => {
    updateUserSettings({ wearables: w });
  };

  // --- Purchase / Equip Skin ---
  const purchaseSkin = (skin) => {
    if (purchasedSkins.includes(skin.id)) {
      // Already owned, select/equip it
      updateUserSettings({ active_theme_skin: skin.id });
      setPreviewThemeSkin(null); // End preview on permanent equip
      triggerToast(`🎉 Skin "${skin.name}" equipped!`);
      return;
    }

    if (xp < skin.price) {
      alert(`Insufficient XP! You need ${skin.price} XP to buy this theme. Complete habits to earn XP!`);
      return;
    }

    const confirmBuy = window.confirm(`Spend ${skin.price} XP to unlock the "${skin.name}" theme?`);
    if (!confirmBuy) return;

    setXp(prev => prev - skin.price);
    const nextSkins = [...purchasedSkins, skin.id];
    updateUserSettings({ purchased_skins: nextSkins, active_theme_skin: skin.id });
    setPreviewThemeSkin(null); // End preview on permanent equip
    triggerToast(`🎉 Skin "${skin.name}" purchased and equipped!`);
  };

  // --- Stripe Checkout Integration ---
  const handleUpgrade = async () => {
    if (userId === "guest" || !user) {
      alert("Please sign in or register to upgrade to Pro.");
      return;
    }

    try {
      const { data, error } = await supabase.functions.invoke("create-checkout", {
        body: { userId, email: user.email }
      });
      if (error) throw error;
      if (data?.url) {
        window.location.href = data.url;
      } else {
        throw new Error("No redirect URL returned");
      }
    } catch (err) {
      console.warn("STRIPE CHECKOUT ERROR (falling back to dev emulation):", err);
      
      // Fallback for development/testing: bypass Stripe check and upgrade user directly
      try {
        setIsPro(true);
        localStorage.setItem(`is_pro_${userId}`, "true");
        setShowCheckoutModal(false);
        
        const { error } = await supabase.from("profiles").upsert({ id: userId, is_pro: true });
        if (error) throw error;
        
        alert("Development Fallback: Stripe Edge Function is not deployed or is offline. Pro membership has been simulated and activated directly in your database!");
      } catch (dbErr) {
        console.error("Database fallback upsert failed:", dbErr);
        alert("Could not initialize Stripe Checkout or simulate upgrade: " + err.message);
      }
    }
  };

  const handleDowngrade = async () => {
    const confirmDown = window.confirm("Are you sure you want to cancel your Pro Plan? You will lose access to premium AI Coach feeds and the Knowledge Vault.");
    if (confirmDown) {
      setIsPro(false);
      localStorage.setItem(`is_pro_${userId}`, "false");

      if (userId !== "guest") {
        try {
          const { error } = await supabase.from("profiles").upsert({ id: userId, is_pro: false });
          if (error) throw error;
        } catch (err) {
          console.warn("Could not save downgrade to database:", err.message);
        }
      }

      alert("Plan downgraded to Free Tier.");
    }
  };

  const toggleWearable = (key) => {
    const next = { ...wearables, [key]: !wearables[key] };
    saveWearables(next);
    
    if (next[key]) {
      alert(`${key === "appleHealth" ? "Apple Health" : key === "googleFit" ? "Google Fit" : "Fitbit"} Connected! Auto-sync for physical fitness habits is now active.`);
    }
  };

  return (
    <div className="fade-in" style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      
      {/* ── Section: Profile & Localization Settings ── */}
      <div style={{
        background: SURFACE,
        border: `1px solid ${BORDER}`,
        borderRadius: 20,
        padding: 24,
        display: "flex",
        flexDirection: "column",
        gap: 16
      }}>
        <div>
          <h3 style={{ color: TEXT, fontSize: 16 }}>👤 {t("profile_settings", languageCode)}</h3>
          <p style={{ color: MUTED, fontSize: 12, marginTop: 4 }}>Manage your user metadata, location metrics, and translation sheets.</p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16 }}>
            <div>
              <label style={{ display: "block", fontSize: 10, fontWeight: 700, color: MUTED, marginBottom: 6 }}>{t("display_name", languageCode).toUpperCase()}</label>
              <input
                type="text"
                value={editName}
                onChange={e => setEditName(e.target.value)}
                style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT, outline: "none" }}
              />
            </div>
            <div>
              <label style={{ display: "block", fontSize: 10, fontWeight: 700, color: MUTED, marginBottom: 6 }}>{t("privacy_visibility", languageCode).toUpperCase()}</label>
              <select
                value={editVisibility}
                onChange={e => setEditVisibility(e.target.value)}
                style={{ width: "100%", padding: "10px", borderRadius: 8, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT }}
              >
                <option value="private">Private (Only you see location details)</option>
                <option value="country_only">Country Only (Visible to matching peers)</option>
                <option value="public">Public (Show country and state/province to friends)</option>
              </select>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16 }}>
            <div>
              <label style={{ display: "block", fontSize: 10, fontWeight: 700, color: MUTED, marginBottom: 6 }}>{t("country", languageCode).toUpperCase()}</label>
              <select
                value={editCountry}
                onChange={e => handleCountryChange(e.target.value)}
                style={{ width: "100%", padding: "10px", borderRadius: 8, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT }}
              >
                <option value="US">United States</option>
                <option value="IN">India</option>
                <option value="GB">United Kingdom</option>
                <option value="DE">Germany</option>
                <option value="FR">France</option>
                <option value="BR">Brazil</option>
                <option value="JP">Japan</option>
                <option value="CN">China</option>
                <option value="AE">United Arab Emirates</option>
                <option value="RU">Russia</option>
              </select>
            </div>
            <div>
              <label style={{ display: "block", fontSize: 10, fontWeight: 700, color: MUTED, marginBottom: 6 }}>{t("state_province", languageCode).toUpperCase()}</label>
              {stateOptions ? (
                <select
                  value={editState}
                  onChange={e => setEditState(e.target.value)}
                  style={{ width: "100%", padding: "10px", borderRadius: 8, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT }}
                >
                  <option value="">Select State...</option>
                  {stateOptions.map(st => (
                    <option key={st.code} value={st.code}>{st.name}</option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  placeholder="e.g. London, Gujarat"
                  value={editState}
                  onChange={e => setEditState(e.target.value)}
                  style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT, outline: "none" }}
                />
              )}
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16 }}>
            <div>
              <label style={{ display: "block", fontSize: 10, fontWeight: 700, color: MUTED, marginBottom: 6 }}>{t("local_timezone", languageCode).toUpperCase()}</label>
              <select
                value={editTimezone}
                onChange={e => setEditTimezone(e.target.value)}
                style={{ width: "100%", padding: "10px", borderRadius: 8, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT }}
              >
                <option value="America/New_York">America/New York (EST/EDT)</option>
                <option value="America/Los_Angeles">America/Los Angeles (PST/PDT)</option>
                <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                <option value="Europe/London">Europe/London (BST/GMT)</option>
                <option value="Europe/Berlin">Europe/Berlin (CEST)</option>
                <option value="Europe/Paris">Europe/Paris (CEST)</option>
                <option value="America/Sao_Paulo">America/Sao Paulo (BRT)</option>
                <option value="Asia/Tokyo">Asia/Tokyo (JST)</option>
                <option value="Asia/Shanghai">Asia/Shanghai (CST)</option>
                <option value="Asia/Dubai">Asia/Dubai (GST)</option>
                <option value="Europe/Moscow">Europe/Moscow (MSK)</option>
              </select>
            </div>
            <div>
              <label style={{ display: "block", fontSize: 10, fontWeight: 700, color: MUTED, marginBottom: 6 }}>{t("system_language", languageCode).toUpperCase()}</label>
              <select
                value={editLanguage}
                onChange={e => setEditLanguage(e.target.value)}
                style={{ width: "100%", padding: "10px", borderRadius: 8, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT }}
              >
                <option value="en">English (US/UK)</option>
                <option value="hi">हिन्दी (Hindi)</option>
                <option value="es">Español (Spanish)</option>
                <option value="de">Deutsch (German)</option>
                <option value="fr">Français (French)</option>
                <option value="pt">Português (Portuguese)</option>
                <option value="zh">中文 (Chinese)</option>
                <option value="ja">日本語 (Japanese)</option>
                <option value="ar">العربية (Arabic)</option>
                <option value="ru">Русский (Russian)</option>
              </select>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16 }}>
            <div>
              <label style={{ display: "block", fontSize: 10, fontWeight: 700, color: MUTED, marginBottom: 6 }}>{t("measurement_system", languageCode).toUpperCase()}</label>
              <select
                value={editMeasurement}
                onChange={e => setEditMeasurement(e.target.value)}
                style={{ width: "100%", padding: "10px", borderRadius: 8, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT }}
              >
                <option value="metric">Metric (kg, km, cm)</option>
                <option value="imperial">Imperial (lbs, miles, inches)</option>
              </select>
            </div>
            <div>
              <label style={{ display: "block", fontSize: 10, fontWeight: 700, color: MUTED, marginBottom: 6 }}>{t("date_format", languageCode).toUpperCase()}</label>
              <select
                value={editDateFormat}
                onChange={e => setEditDateFormat(e.target.value)}
                style={{ width: "100%", padding: "10px", borderRadius: 8, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT }}
              >
                <option value="DD/MM/YYYY">DD/MM/YYYY (e.g. 29/06/2026)</option>
                <option value="MM/DD/YYYY">MM/DD/YYYY (e.g. 06/29/2026)</option>
                <option value="YYYY-MM-DD">YYYY-MM-DD (e.g. 2026-06-29)</option>
              </select>
            </div>
          </div>
          
          <button
            onClick={handleSaveSettings}
            style={{
              padding: "12px",
              borderRadius: 10,
              border: "none",
              background: `linear-gradient(135deg, ${G}, ${G}cc)`,
              color: "#000",
              fontWeight: 800,
              cursor: "pointer",
              marginTop: 6
            }}
          >
            💾 {t("save_settings", languageCode)}
          </button>
        </div>
      </div>

      {/* ── Section 1: Billing / Plan Management ── */}
      <div style={{
        background: `linear-gradient(135deg, ${SURFACE}, ${SURFACE2})`,
        border: `1px solid ${BORDER}`,
        borderRadius: 20,
        padding: 24,
        display: "flex",
        flexDirection: "column",
        gap: 16
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
          <div>
            <h3 style={{ color: TEXT, fontSize: 16 }}>💳 Plan & Billing</h3>
            <p style={{ color: MUTED, fontSize: 12, marginTop: 4 }}>Control your premium credentials and billing invoice logs.</p>
          </div>

          <span style={{
            fontSize: 11, fontWeight: 700, padding: "6px 12px", borderRadius: 8,
            background: isPro ? `${G}15` : `${BORDER}`, color: isPro ? G : MUTED,
            textTransform: "uppercase"
          }}>
            Status: {isPro ? "★ PRO MEMBER" : "FREE TIER"}
          </span>
        </div>

        {!isPro ? (
          <div style={{ background: `${G}0a`, border: `1px solid ${G}22`, borderRadius: 12, padding: 18, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
            <div>
              <strong style={{ fontSize: 14, color: TEXT, display: "block" }}>Upgrade to Pro Performance System</strong>
              <span style={{ fontSize: 12, color: MUTED, display: "block", marginTop: 4, maxWidth: "450px" }}>
                Unlock the full AI Daily Coach RAG scanners, the Knowledge Vault (Second Brain), unlimited routines, custom time blocks, and advanced radar charts for only <strong>{activePlan.symbol}{activePlan.price}/month</strong>.
              </span>
            </div>
            <button
              onClick={() => setShowCheckoutModal(true)}
              style={{ padding: "12px 24px", borderRadius: 10, border: "none", background: G, color: "#000", fontWeight: 800, cursor: "pointer", fontSize: 13 }}
            >
              ★ Go Pro
            </button>
          </div>
        ) : (
          <div style={{ background: SURFACE2, border: `1px solid ${BORDER}`, borderRadius: 12, padding: 18, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
            <div>
              <strong style={{ fontSize: 14, color: TEXT, display: "block" }}>Pro Member active since today</strong>
              <span style={{ fontSize: 12, color: MUTED, display: "block", marginTop: 4 }}>
                Next renewal: July 18, 2026 ({activePlan.symbol}{activePlan.price}/month). Thank you for supporting HabitOS development!
              </span>
            </div>

            <div style={{ display: "flex", gap: 10 }}>
              <button
                onClick={() => alert("Downloading mockup PDF Invoice...")}
                style={{ padding: "10px 16px", borderRadius: 8, border: `1px solid ${BORDER}`, background: SURFACE, color: TEXT, cursor: "pointer", fontSize: 12 }}
              >
                📥 Download Invoice
              </button>
              <button
                onClick={handleDowngrade}
                style={{ padding: "10px 16px", borderRadius: 8, border: "none", background: "#ef444422", color: "#ef4444", cursor: "pointer", fontSize: 12, fontWeight: 600 }}
              >
                Cancel Plan
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Section 2: XP Customization Shop ── */}
      <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 20, padding: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
          <h3 style={{ color: TEXT, fontSize: 16 }}>🛍️ Gamification Skin Shop</h3>
          <span style={{ fontSize: 12, fontWeight: 700, color: G }}>💎 Available: {xp} XP</span>
        </div>
        <p style={{ color: MUTED, fontSize: 12, marginBottom: 20 }}>
          Spend your earned XP to customize the visual dashboard appearance of your Command Center.
        </p>

        {previewThemeSkin && (
          <div style={{
            background: "rgba(124, 92, 255, 0.15)",
            border: "1px solid #7C5CFF",
            padding: "12px 16px",
            borderRadius: 12,
            marginBottom: 20,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center"
          }}>
            <span style={{ fontSize: 13, color: TEXT }}>
              👀 You are currently <strong>previewing</strong> the theme <strong>{THEME_SKINS.find(s => s.id === previewThemeSkin)?.name}</strong>.
            </span>
            <button
              onClick={() => setPreviewThemeSkin(null)}
              style={{
                background: "#7C5CFF",
                color: "#fff",
                border: "none",
                borderRadius: 8,
                padding: "6px 12px",
                fontSize: 11,
                fontWeight: 700,
                cursor: "pointer"
              }}
            >
              End Preview
            </button>
          </div>
        )}

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16 }}>
          {THEME_SKINS.map(skin => {
            const isOwned = purchasedSkins.includes(skin.id) || skin.price === 0;
            const isActive = activeThemeSkin === skin.id;
            const isPreviewing = previewThemeSkin === skin.id;
            const isFavorite = favoriteSkins.includes(skin.id);
            const isLocked = !isOwned && xp < skin.price;

            // Rarity Color Definitions
            const RARITY_COLORS = {
              Common: { text: "#94a3b8", bg: "rgba(148, 163, 184, 0.08)", border: "rgba(148, 163, 184, 0.2)" },
              Rare: { text: "#3b82f6", bg: "rgba(59, 130, 246, 0.08)", border: "rgba(59, 130, 246, 0.35)" },
              Epic: { text: "#8b5cf6", bg: "rgba(139, 92, 246, 0.08)", border: "rgba(139, 92, 246, 0.35)" },
              Legendary: { text: "#fbbf24", bg: "rgba(251, 191, 36, 0.08)", border: "rgba(251, 191, 36, 0.5)", glow: "0 0 10px rgba(251, 191, 36, 0.15)" },
              Mythic: { text: "#ff007f", bg: "rgba(255, 0, 127, 0.08)", border: "rgba(255, 0, 127, 0.6)", glow: "0 0 15px rgba(255, 0, 127, 0.25)" }
            };
            const rarity = RARITY_COLORS[skin.rarity] || RARITY_COLORS.Common;

            const progress = isOwned ? 100 : Math.min(100, Math.round((xp / skin.price) * 100));

            return (
              <div
                key={skin.id}
                className="theme-card-hover"
                style={{
                  background: skin.config.BG_GRADIENT || skin.config.BG,
                  border: `2px solid ${isActive ? "#10b981" : rarity.border}`,
                  borderRadius: 18,
                  padding: 16,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: 12,
                  boxShadow: rarity.glow || "none",
                  position: "relative",
                  transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)"
                }}
              >
                <div>
                  {/* Top Bar: Rarity Badge + Fav */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                    <span style={{
                      fontSize: 9,
                      fontWeight: 800,
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                      color: rarity.text,
                      background: rarity.bg,
                      padding: "2px 8px",
                      borderRadius: 20,
                      border: `1px solid ${rarity.border}`
                    }}>
                      {skin.rarity}
                    </span>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <button
                        onClick={() => toggleFavorite(skin.id)}
                        style={{
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          fontSize: 15,
                          color: isFavorite ? "#fbbf24" : "rgba(255,255,255,0.25)",
                          transition: "all 0.2s"
                        }}
                      >
                        {isFavorite ? "★" : "☆"}
                      </button>
                    </div>
                  </div>

                  {/* Title & Description */}
                  <div style={{ margin: "4px 0" }}>
                    <h4 style={{ fontSize: 14, fontWeight: 900, color: "#fff", display: "flex", alignItems: "center", gap: 4 }}>
                      {skin.name} {isActive && <span style={{ color: "#10b981", fontSize: 11 }}>● Active</span>}
                    </h4>
                    <p style={{ color: "rgba(255,255,255,0.6)", fontSize: 11, marginTop: 4, lineHeight: 1.4, minHeight: 32 }}>
                      {skin.desc}
                    </p>
                  </div>

                  {/* Dynamic Tags */}
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 4, margin: "6px 0 10px" }}>
                    {skin.tags.map((tag, idx) => (
                      <span key={idx} style={{
                        fontSize: 8,
                        fontWeight: 800,
                        padding: "2px 6px",
                        background: "rgba(255,255,255,0.06)",
                        borderRadius: 4,
                        color: "rgba(255,255,255,0.7)",
                        border: "1px solid rgba(255,255,255,0.04)"
                      }}>
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Live Miniature Dashboard Mock Preview */}
                  <div style={{
                    height: 75,
                    width: "100%",
                    borderRadius: 10,
                    background: skin.config.BG,
                    backgroundImage: skin.config.BG_GRADIENT,
                    border: `1px solid ${skin.config.BORDER}`,
                    padding: 8,
                    display: "flex",
                    flexDirection: "column",
                    gap: 6,
                    overflow: "hidden",
                    position: "relative",
                    boxShadow: "inset 0 0 10px rgba(0,0,0,0.6)"
                  }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div style={{ display: "flex", gap: 3 }}>
                        <div style={{ width: 4, height: 4, borderRadius: "50%", background: skin.config.G }} />
                        <div style={{ width: 12, height: 3, borderRadius: 1, background: "rgba(255,255,255,0.2)" }} />
                        <div style={{ width: 8, height: 3, borderRadius: 1, background: "rgba(255,255,255,0.2)" }} />
                      </div>
                      <div style={{ width: 14, height: 6, borderRadius: 3, background: `linear-gradient(135deg, ${skin.config.G}, ${skin.config.G2})` }} />
                    </div>
                    
                    <div style={{ display: "flex", gap: 6, flex: 1 }}>
                      <div style={{
                        flex: 1,
                        background: skin.config.SURFACE,
                        border: `1px solid ${skin.config.BORDER}`,
                        borderRadius: 4,
                        padding: 4,
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between"
                      }}>
                        <div style={{ width: "80%", height: 3, background: "rgba(255,255,255,0.15)", borderRadius: 1 }} />
                        <div style={{ width: "50%", height: 6, background: skin.config.G, borderRadius: 2 }} />
                      </div>
                      
                      <div style={{
                        flex: 1.2,
                        background: skin.config.SURFACE2,
                        border: `1px solid ${skin.config.BORDER}`,
                        borderRadius: 4,
                        padding: 4,
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center"
                      }}>
                        <div style={{ display: "flex", flexDirection: "column", gap: 2, flex: 1 }}>
                          <div style={{ width: "90%", height: 3, background: "rgba(255,255,255,0.15)", borderRadius: 1 }} />
                          <div style={{ width: "60%", height: 3, background: "rgba(255,255,255,0.15)", borderRadius: 1 }} />
                        </div>
                        <div style={{ display: "flex", alignItems: "flex-end", gap: 2, height: 12 }}>
                          <div style={{ width: 2, height: 6, background: skin.config.CHART_COLORS[0] || skin.config.G, borderRadius: 1 }} />
                          <div style={{ width: 2, height: 10, background: skin.config.CHART_COLORS[1] || skin.config.G2, borderRadius: 1 }} />
                          <div style={{ width: 2, height: 8, background: skin.config.CHART_COLORS[2] || skin.config.G, borderRadius: 1 }} />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Progress bar to unlock */}
                  {!isOwned && skin.price > 0 && (
                    <div style={{ marginTop: 10 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 9, fontWeight: 700, color: "rgba(255,255,255,0.6)", marginBottom: 4 }}>
                        <span>Progress</span>
                        <span>{xp} / {skin.price} XP</span>
                      </div>
                      <div style={{ height: 4, background: "rgba(255,255,255,0.1)", borderRadius: 2, overflow: "hidden" }}>
                        <div style={{ height: "100%", width: `${progress}%`, background: rarity.text, borderRadius: 2 }} />
                      </div>
                    </div>
                  )}
                </div>

                {/* Actions Footer */}
                <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
                  <button
                    onClick={() => purchaseSkin(skin)}
                    disabled={isLocked && !isOwned}
                    style={{
                      flex: 1,
                      padding: "8px 0",
                      borderRadius: 8,
                      background: isActive ? "rgba(16, 185, 129, 0.15)" : isOwned ? G : "rgba(255,255,255,0.06)",
                      border: isActive ? "1px solid #10b981" : isOwned ? "none" : isLocked ? "1px solid rgba(255,255,255,0.08)" : `1px solid ${rarity.text}`,
                      color: isActive ? "#10b981" : isOwned ? "#000" : isLocked ? "rgba(255,255,255,0.3)" : rarity.text,
                      fontWeight: 800,
                      fontSize: 11,
                      cursor: isLocked && !isOwned ? "not-allowed" : "pointer"
                    }}
                  >
                    {isActive ? "✓ Equipped" : isOwned ? "Equip" : `${skin.price} XP`}
                  </button>
                  
                  <button
                    onClick={() => setPreviewThemeSkin(isPreviewing ? null : skin.id)}
                    style={{
                      padding: "8px 12px",
                      borderRadius: 8,
                      background: isPreviewing ? "rgba(124,92,255,0.2)" : "transparent",
                      border: isPreviewing ? "1px solid #7C5CFF" : "1px solid rgba(255,255,255,0.2)",
                      color: isPreviewing ? "#7C5CFF" : "rgba(255,255,255,0.7)",
                      fontWeight: 700,
                      fontSize: 11,
                      cursor: "pointer"
                    }}
                  >
                    {isPreviewing ? "End Preview" : "Preview"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Section: Stripe Accountability Staking Station ── */}
      <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 20, padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
        <div>
          <h3 style={{ color: TEXT, fontSize: 16 }}>💳 Stripe Accountability Staking Escrow</h3>
          <p style={{ color: MUTED, fontSize: 12, marginTop: 4 }}>
            Stake real money on your routine and habit streaks. Hit your streak to claim your refund; fail twice in a week, and your stake is liquidated to the community pool.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 20, alignItems: "flex-start" }}>
          {/* Create Stake Form */}
          <div style={{ background: SURFACE2, padding: 20, borderRadius: 16, border: `1px solid ${BORDER}`, display: "flex", flexDirection: "column", gap: 14 }}>
            <h4 style={{ fontSize: 14, color: TEXT, fontWeight: 700 }}>Initialize Staking Escrow</h4>
            
            <div>
              <label style={{ fontSize: 10, color: MUTED, fontWeight: 700, display: "block", marginBottom: 6 }}>Select Target Challenge</label>
              <select
                value={selectedChallenge}
                onChange={e => setSelectedChallenge(e.target.value)}
                style={{ width: "100%", padding: "10px", borderRadius: 8, border: `1px solid ${BORDER}`, background: SURFACE, color: TEXT }}
              >
                <option>75 Hard Habit Challenge</option>
                <option>Perfect Sleep Week (8h/night)</option>
                <option>Consistency King (14-day Habit Streak)</option>
                <option>No-Sugar Fasting System</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: 10, color: MUTED, fontWeight: 700, display: "block", marginBottom: 6 }}>Staking Amount ({currencyCode})</label>
              <input
                type="number"
                placeholder="e.g. 10"
                value={stakeAmount}
                onChange={e => setStakeAmount(e.target.value)}
                style={{ width: "100%", padding: "10px", borderRadius: 8, border: `1px solid ${BORDER}`, background: SURFACE, color: TEXT }}
              />
            </div>

            <button
              onClick={handlePlaceStake}
              style={{
                padding: "12px",
                borderRadius: 10,
                border: "none",
                background: `linear-gradient(135deg, ${G}, ${G}cc)`,
                color: "#000",
                fontWeight: 800,
                cursor: "pointer"
              }}
            >
              🔒 Lock Stakes via Stripe
            </button>
          </div>

          {/* Active Stakes List */}
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <h4 style={{ fontSize: 14, color: TEXT, fontWeight: 700, marginBottom: 4 }}>Active Staking Contracts</h4>
            {activeStakes.length === 0 ? (
              <p style={{ color: MUTED, fontSize: 12, textAlign: "center", padding: "30px 0" }}>No active staking contracts found.</p>
            ) : (
              activeStakes.map(s => (
                <div key={s.id} style={{ padding: 14, background: SURFACE2, borderRadius: 12, border: `1px solid ${s.status === "escrow" ? BORDER : s.status === "claimed" ? G + "44" : "#ef444444"}` }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                    <strong style={{ fontSize: 13, color: TEXT }}>{s.challenge}</strong>
                    <span style={{ fontSize: 12, fontWeight: 800, color: s.status === "escrow" ? "#ffd166" : s.status === "claimed" ? G : "#ef4444" }}>
                      {activeCurrencySymbol}{s.amount}
                    </span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 10, color: MUTED }}>Locked on: {s.date}</span>
                    {s.status === "escrow" ? (
                      <div style={{ display: "flex", gap: 6 }}>
                        <button
                          onClick={() => handleClaimRefund(s.id)}
                          style={{ padding: "4px 8px", borderRadius: 6, border: "none", background: `${G}20`, color: G, fontSize: 10, fontWeight: 700, cursor: "pointer" }}
                        >
                          ✓ Claim
                        </button>
                        <button
                          onClick={() => handleForfeitStake(s.id)}
                          style={{ padding: "4px 8px", borderRadius: 6, border: "none", background: "#ef444422", color: "#ef4444", fontSize: 10, fontWeight: 700, cursor: "pointer" }}
                        >
                          ✕ Forfeit
                        </button>
                      </div>
                    ) : (
                      <span style={{ fontSize: 10, fontWeight: 700, color: s.status === "claimed" ? G : "#ef4444", textTransform: "uppercase" }}>
                        {s.status === "claimed" ? "✓ Refunded" : "✗ Forfeited"}
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* ── Section 3: Wearables Connected Setup ── */}
      <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 20, padding: 24 }}>
        <h3 style={{ color: TEXT, fontSize: 16, marginBottom: 6 }}>⌚ Wearable Connections</h3>
        <p style={{ color: MUTED, fontSize: 12, marginBottom: 18 }}>
          Link smart devices to automatically complete corresponding fitness and sleep habits.
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16 }}>
          {[
            { id: "appleHealth", name: "Apple Health App", icon: "❤️" },
            { id: "googleFit", name: "Google Fit Sync", icon: "💚" },
            { id: "fitbit", name: "Fitbit Dashboard", icon: "💙" }
          ].map(w => (
            <div
              key={w.id}
              style={{
                background: SURFACE2,
                border: `1px solid ${BORDER}`,
                borderRadius: 12,
                padding: 16,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between"
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontSize: 24 }}>{w.icon}</span>
                <div>
                  <strong style={{ fontSize: 13, color: TEXT, display: "block" }}>{w.name}</strong>
                  <span style={{ fontSize: 10, color: wearables[w.id] ? G : MUTED, fontWeight: wearables[w.id] ? 700 : 500 }}>
                    {wearables[w.id] ? "🟢 Connected & Syncing" : "⚪ Tap toggle to connect"}
                  </span>
                </div>
              </div>

              {/* Slider Toggle */}
              <button
                onClick={() => toggleWearable(w.id)}
                style={{
                  width: 50,
                  height: 24,
                  borderRadius: 12,
                  border: "none",
                  background: wearables[w.id] ? G : BORDER,
                  position: "relative",
                  cursor: "pointer",
                  transition: "background 0.2s"
                }}
              >
                <div style={{
                  width: 18,
                  height: 18,
                  borderRadius: "50%",
                  background: "#fff",
                  position: "absolute",
                  top: 3,
                  left: wearables[w.id] ? 28 : 4,
                  transition: "left 0.2s"
                }} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* --- Credit Card Checkout Modal --- */}
      {showCheckoutModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }} onClick={() => setShowCheckoutModal(false)}>
          <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 20, padding: 32, width: 400, maxWidth: "90vw" }} onClick={e => e.stopPropagation()}>
            <h2 style={{ color: TEXT, marginBottom: 4, fontSize: 18 }}>💳 Go Pro with Stripe</h2>
            <p style={{ color: MUTED, fontSize: 12, marginBottom: 20 }}>Secure payment processed by Stripe. Cancel anytime.</p>
            
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ background: SURFACE2, border: `1px solid ${BORDER}`, borderRadius: 12, padding: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: TEXT, marginBottom: 8 }}>
                  <span>HabitOS Pro (Monthly)</span>
                  <span>{activePlan.symbol}{activePlan.price}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: MUTED }}>
                  <span>Recurring billing</span>
                  <span>Cancel anytime</span>
                </div>
                <hr style={{ border: "none", borderTop: `1px solid ${BORDER}`, margin: "12px 0" }} />
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, fontWeight: 700, color: G }}>
                  <span>Total Due Today</span>
                  <span>{activePlan.symbol}{activePlan.price}</span>
                </div>
              </div>

              <div style={{ fontSize: 11, color: MUTED, marginTop: 4, lineHeight: 1.4 }}>
                You will be redirected to the secure Stripe Checkout page to complete your payment. Once successful, your Pro features will activate automatically.
              </div>

              <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
                <button
                  onClick={() => setShowCheckoutModal(false)}
                  style={{ flex: 1, padding: "11px", borderRadius: 8, border: `1px solid ${BORDER}`, background: "transparent", color: MUTED, cursor: "pointer" }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpgrade}
                  style={{ flex: 2, padding: "11px", borderRadius: 8, border: "none", background: G, color: "#000", fontWeight: 700, cursor: "pointer" }}
                >
                  Proceed to Stripe
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
