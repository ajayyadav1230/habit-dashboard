/* eslint-disable react-refresh/only-export-components */
/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable react-hooks/exhaustive-deps */
import { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import { userService } from "../services/userService";
import { useTheme } from "./ThemeContext";

const UserContext = createContext();

export function UserProvider({ children }) {
  const { user } = useAuth();
  const { setActiveThemeSkin } = useTheme();

  const [profileName, setProfileName] = useState("");
  const [xp, setXp] = useState(0);
  const [xpLog, setXpLog] = useState([]);
  const [streakFreezes, setStreakFreezes] = useState(1);
  const [isPro, setIsPro] = useState(false);
  const [onboarded, setOnboarded] = useState(false);
  const [toast, setToast] = useState(null);

  // Localization States
  const [countryCode, setCountryCode] = useState("US");
  const [stateCode, setStateCode] = useState("");
  const [languageCode, setLanguageCode] = useState("en");
  const [currencyCode, setCurrencyCode] = useState("USD");
  const [timezone, setTimezone] = useState("America/New_York");
  const [measurementSystem, setMeasurementSystem] = useState("metric");
  const [dateFormat, setDateFormat] = useState("DD/MM/YYYY");
  const [profileVisibility, setProfileVisibility] = useState("private");

  // Shop & Settings States
  const [purchasedSkins, setPurchasedSkins] = useState(["default"]);
  const [wearables, setWearables] = useState({
    appleHealth: false,
    googleFit: false,
    fitbit: false
  });
  const [activeStakes, setActiveStakes] = useState([]);
  const [safeAiFilter, setSafeAiFilter] = useState(false);
  const [inAppLockout, setInAppLockout] = useState(false);

  const loadProfileData = async () => {
    if (!user) return;
    try {
      const data = await userService.loadProfile(user.id);
      if (data) {
        setProfileName(data.name || "");
        if (typeof data.xp === "number") setXp(data.xp);
        if (typeof data.streak_freezes === "number") setStreakFreezes(data.streak_freezes);
        setIsPro(Boolean(data.is_pro));
        setOnboarded(Boolean(data.onboarding_completed));

        // Hybrid offline-first fallback if Supabase DDL columns don't exist yet
        const cachedCountry = localStorage.getItem(`country_code_${user.id}`);
        const cachedState = localStorage.getItem(`state_code_${user.id}`);
        const cachedLanguage = localStorage.getItem(`language_code_${user.id}`);
        const cachedCurrency = localStorage.getItem(`currency_code_${user.id}`);

        setCountryCode(data.country_code || cachedCountry || "US");
        setStateCode(data.state_code !== undefined && data.state_code !== null ? data.state_code : (cachedState || ""));
        setLanguageCode(data.language_code || cachedLanguage || "en");
        setCurrencyCode(data.currency_code || cachedCurrency || "USD");
        setTimezone(data.timezone || "America/New_York");
        setMeasurementSystem(data.measurement_system || "metric");
        setDateFormat(data.date_format || "DD/MM/YYYY");
        setProfileVisibility(data.profile_visibility || "private");
        
        localStorage.setItem(`is_pro_${user.id}`, data.is_pro ? "true" : "false");
        localStorage.setItem(`onboarded_${user.id}`, data.onboarding_completed ? "true" : "false");
        localStorage.setItem(`country_code_${user.id}`, data.country_code || cachedCountry || "US");
        localStorage.setItem(`state_code_${user.id}`, data.state_code !== undefined && data.state_code !== null ? data.state_code : (cachedState || ""));
        localStorage.setItem(`language_code_${user.id}`, data.language_code || cachedLanguage || "en");
        localStorage.setItem(`currency_code_${user.id}`, data.currency_code || cachedCurrency || "USD");
      }

      // Fetch user settings/shop data
      userService.getUserSettings(user.id)
        .then(settings => {
          if (settings) {
            setPurchasedSkins(settings.purchased_skins || ["default"]);
            setActiveThemeSkin(settings.active_theme_skin || "default");
            setWearables(settings.wearables || { appleHealth: false, googleFit: false, fitbit: false });
            setActiveStakes(settings.accountability_stakes || []);
            setSafeAiFilter(Boolean(settings.safe_ai_filter));
            setInAppLockout(Boolean(settings.in_app_lockout));

            localStorage.setItem(`active_skin_${user.id}`, settings.active_theme_skin || "default");
            localStorage.setItem(`purchased_skins_${user.id}`, JSON.stringify(settings.purchased_skins || ["default"]));
            localStorage.setItem(`wearables_${user.id}`, JSON.stringify(settings.wearables || { appleHealth: false, googleFit: false, fitbit: false }));
            localStorage.setItem(`accountability_stakes_${user.id}`, JSON.stringify(settings.accountability_stakes || []));
            localStorage.setItem(`safe_ai_filter_${user.id}`, settings.safe_ai_filter ? "true" : "false");
            localStorage.setItem(`in_app_lockout_${user.id}`, settings.in_app_lockout ? "true" : "false");
          }
        })
        .catch(err => console.warn("Could not load user settings from database:", err.message));
    } catch (err) {
      console.warn("Could not load profile from Supabase, loading from cache:", err.message);
      setIsPro(localStorage.getItem(`is_pro_${user.id}`) === "true");
      setOnboarded(localStorage.getItem(`onboarded_${user.id}`) === "true");
      setCountryCode(localStorage.getItem(`country_code_${user.id}`) || "US");
      setStateCode(localStorage.getItem(`state_code_${user.id}`) || "");
      setLanguageCode(localStorage.getItem(`language_code_${user.id}`) || "en");
      setCurrencyCode(localStorage.getItem(`currency_code_${user.id}`) || "USD");

      const cachedSkins = localStorage.getItem(`purchased_skins_${user.id}`);
      setPurchasedSkins(cachedSkins ? JSON.parse(cachedSkins) : ["default"]);
      const cachedActiveSkin = localStorage.getItem(`active_skin_${user.id}`) || "default";
      setActiveThemeSkin(cachedActiveSkin);
      const cachedWearables = localStorage.getItem(`wearables_${user.id}`);
      setWearables(cachedWearables ? JSON.parse(cachedWearables) : { appleHealth: false, googleFit: false, fitbit: false });
      const cachedStakes = localStorage.getItem(`accountability_stakes_${user.id}`);
      setActiveStakes(cachedStakes ? JSON.parse(cachedStakes) : []);
      setSafeAiFilter(localStorage.getItem(`safe_ai_filter_${user.id}`) === "true");
      setInAppLockout(localStorage.getItem(`in_app_lockout_${user.id}`) === "true");
    }
  };

  // Sync profile data when user is loaded
  useEffect(() => {
    if (user) {
      loadProfileData();
    } else {
      // Guest fallback or defaults
      setProfileName("Guest User");
      setXp(0);
      setStreakFreezes(1);
      setIsPro(false);
      setOnboarded(localStorage.getItem("onboarded_guest") === "true");
      setCountryCode(localStorage.getItem("country_code_guest") || "US");
      setStateCode(localStorage.getItem("state_code_guest") || "");
      setLanguageCode(localStorage.getItem("language_code_guest") || "en");
      setCurrencyCode(localStorage.getItem("currency_code_guest") || "USD");

      // Load shop and settings from guest cache
      const cachedSkins = localStorage.getItem("purchased_skins_guest");
      setPurchasedSkins(cachedSkins ? JSON.parse(cachedSkins) : ["default"]);
      const cachedActiveSkin = localStorage.getItem("active_skin_guest") || "default";
      setActiveThemeSkin(cachedActiveSkin);
      const cachedWearables = localStorage.getItem("wearables_guest");
      setWearables(cachedWearables ? JSON.parse(cachedWearables) : { appleHealth: false, googleFit: false, fitbit: false });
      const cachedStakes = localStorage.getItem("accountability_stakes_guest");
      setActiveStakes(cachedStakes ? JSON.parse(cachedStakes) : []);
      setSafeAiFilter(localStorage.getItem("safe_ai_filter_guest") === "true");
      setInAppLockout(localStorage.getItem("in_app_lockout_guest") === "true");
    }
  }, [user]);

  const saveProfileName = async (newName) => {
    setProfileName(newName);
    if (user) {
      try {
        await userService.updateProfile(user.id, { name: newName });
      } catch (err) {
        console.error("Error saving profile name:", err);
      }
    }
  };

  const awardXp = (amount, label) => {
    setXp((prev) => {
      const next = prev + amount;
      if (user) {
        userService.persistProgress(user.id, next, streakFreezes).catch((err) => {
          console.error("Error persisting XP progress:", err);
        });
      }
      return next;
    });
    setXpLog((prev) => [{ label, amount, at: Date.now() }, ...prev].slice(0, 10));
  };

  const useStreakFreeze = async () => {
    if (streakFreezes <= 0) return;
    setStreakFreezes((prev) => {
      const next = prev - 1;
      if (user) {
        userService.persistProgress(user.id, xp, next).catch((err) => {
          console.error("Error persisting streak freezes progress:", err);
        });
      }
      return next;
    });
    triggerToast("🧊 Streak protected! You used a streak freeze.");
  };

  const completeOnboarding = async (settings = {}) => {
    setOnboarded(true);
    setProfileName(settings.name || "User");
    setCountryCode(settings.countryCode || "US");
    setStateCode(settings.stateCode || "");
    setLanguageCode(settings.languageCode || "en");
    setCurrencyCode(settings.currencyCode || "USD");
    setTimezone(settings.timezone || "America/New_York");
    setMeasurementSystem(settings.measurementSystem || "metric");
    setDateFormat(settings.dateFormat || "DD/MM/YYYY");
    setProfileVisibility(settings.profileVisibility || "private");

    if (user) {
      localStorage.setItem(`onboarded_${user.id}`, "true");
      localStorage.setItem(`country_code_${user.id}`, settings.countryCode || "US");
      localStorage.setItem(`state_code_${user.id}`, settings.stateCode || "");
      localStorage.setItem(`language_code_${user.id}`, settings.languageCode || "en");
      localStorage.setItem(`currency_code_${user.id}`, settings.currencyCode || "USD");
      try {
        await userService.completeOnboarding(user.id, settings);
      } catch (e) {
        console.error("Error completing onboarding in database:", e);
      }
    } else {
      localStorage.setItem("onboarded_guest", "true");
      localStorage.setItem("country_code_guest", settings.countryCode || "US");
      localStorage.setItem("state_code_guest", settings.stateCode || "");
      localStorage.setItem("language_code_guest", settings.languageCode || "en");
      localStorage.setItem("currency_code_guest", settings.currencyCode || "USD");
    }
    awardXp(200, "Onboarding Completed");
    triggerToast("🎉 Welcome to HabitOS! Your localized starter setup is complete. +200 XP!");
  };

  const updateProfileSettings = async (settings) => {
    // 1. Update React local states immediately
    if (settings.name) setProfileName(settings.name);
    if (settings.countryCode) setCountryCode(settings.countryCode);
    if (settings.stateCode !== undefined) setStateCode(settings.stateCode);
    if (settings.languageCode) setLanguageCode(settings.languageCode);
    if (settings.currencyCode) setCurrencyCode(settings.currencyCode);
    if (settings.timezone) setTimezone(settings.timezone);
    if (settings.measurementSystem) setMeasurementSystem(settings.measurementSystem);
    if (settings.dateFormat) setDateFormat(settings.dateFormat);
    if (settings.profileVisibility) setProfileVisibility(settings.profileVisibility);

    // 2. Persist immediately to localStorage
    const suffix = user ? user.id : "guest";
    localStorage.setItem(`country_code_${suffix}`, settings.countryCode || countryCode);
    localStorage.setItem(`state_code_${suffix}`, settings.stateCode !== undefined ? settings.stateCode : stateCode);
    localStorage.setItem(`language_code_${suffix}`, settings.languageCode || languageCode);
    localStorage.setItem(`currency_code_${suffix}`, settings.currencyCode || currencyCode);

    // 3. Attempt database sync
    if (user) {
      try {
        await userService.updateProfile(user.id, {
          name: settings.name !== undefined ? settings.name : profileName,
          country_code: settings.countryCode !== undefined ? settings.countryCode : countryCode,
          state_code: settings.stateCode !== undefined ? settings.stateCode : stateCode,
          language_code: settings.languageCode !== undefined ? settings.languageCode : languageCode,
          currency_code: settings.currencyCode !== undefined ? settings.currencyCode : currencyCode,
          timezone: settings.timezone !== undefined ? settings.timezone : timezone,
          measurement_system: settings.measurementSystem !== undefined ? settings.measurementSystem : measurementSystem,
          date_format: settings.dateFormat !== undefined ? settings.dateFormat : dateFormat,
          profile_visibility: settings.profileVisibility !== undefined ? settings.profileVisibility : profileVisibility
        });
        triggerToast("💾 Profile settings updated successfully!");
      } catch (e) {
        console.warn("Could not sync profile settings to Supabase, saved locally:", e);
        triggerToast("💾 Saved locally (Run Supabase SQL queries to sync to cloud)!");
      }
    } else {
      triggerToast("💾 Local profile settings updated!");
    }
  };

  const triggerToast = (msg) => {
    setToast({
      message: msg,
      id: Date.now(),
    });
  };

  const updateUserSettings = async (updates) => {
    if (updates.purchased_skins) setPurchasedSkins(updates.purchased_skins);
    if (updates.active_theme_skin) {
      setActiveThemeSkin(updates.active_theme_skin);
      localStorage.setItem(`active_skin_${user ? user.id : "guest"}`, updates.active_theme_skin);
    }
    if (updates.wearables) setWearables(updates.wearables);
    if (updates.accountability_stakes) setActiveStakes(updates.accountability_stakes);
    if (updates.safe_ai_filter !== undefined) setSafeAiFilter(updates.safe_ai_filter);
    if (updates.in_app_lockout !== undefined) setInAppLockout(updates.in_app_lockout);

    const suffix = user ? user.id : "guest";
    if (updates.purchased_skins) localStorage.setItem(`purchased_skins_${suffix}`, JSON.stringify(updates.purchased_skins));
    if (updates.wearables) localStorage.setItem(`wearables_${suffix}`, JSON.stringify(updates.wearables));
    if (updates.accountability_stakes) localStorage.setItem(`accountability_stakes_${suffix}`, JSON.stringify(updates.accountability_stakes));
    if (updates.safe_ai_filter !== undefined) localStorage.setItem(`safe_ai_filter_${suffix}`, updates.safe_ai_filter ? "true" : "false");
    if (updates.in_app_lockout !== undefined) localStorage.setItem(`in_app_lockout_${suffix}`, updates.in_app_lockout ? "true" : "false");

    if (user) {
      try {
        await userService.saveUserSettings(user.id, updates);
      } catch (err) {
        console.error("Error saving user settings to Supabase:", err);
      }
    }
  };

  return (
    <UserContext.Provider
      value={{
        profileName,
        setProfileName: saveProfileName,
        xp,
        setXp,
        xpLog,
        setXpLog,
        streakFreezes,
        setStreakFreezes,
        isPro,
        setIsPro,
        onboarded,
        completeOnboarding,
        updateProfileSettings,
        awardXp,
        useStreakFreeze,
        toast,
        setToast,
        triggerToast,
        countryCode,
        stateCode,
        languageCode,
        currencyCode,
        timezone,
        measurementSystem,
        dateFormat,
        profileVisibility,
        setCountryCode,
        setStateCode,
        setLanguageCode,
        setCurrencyCode,
        setTimezone,
        setMeasurementSystem,
        setDateFormat,
        setProfileVisibility,

        // Settings & Shop Exports
        purchasedSkins,
        wearables,
        activeStakes,
        safeAiFilter,
        inAppLockout,
        updateUserSettings
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
}
