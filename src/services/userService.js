import supabase from "./supabase";

export const userService = {
  async loadProfile(userId) {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();
    if (error) throw error;
    return data;
  },

  async updateProfile(userId, data) {
    const { error } = await supabase
      .from("profiles")
      .update(data)
      .eq("id", userId);
    if (error) throw error;
  },

  async persistProgress(userId, xp, streakFreezes) {
    const { error } = await supabase
      .from("profiles")
      .update({ xp, streak_freezes: streakFreezes })
      .eq("id", userId);
    if (error) throw error;
  },

  async completeOnboarding(userId, settings = {}) {
    const { error } = await supabase
      .from("profiles")
      .update({ 
        onboarding_completed: true,
        name: settings.name,
        country_code: settings.countryCode,
        state_code: settings.stateCode,
        language_code: settings.languageCode,
        currency_code: settings.currencyCode,
        timezone: settings.timezone,
        measurement_system: settings.measurementSystem,
        date_format: settings.dateFormat,
        profile_visibility: settings.profileVisibility
      })
      .eq("id", userId);
    if (error) throw error;
  },

  // --- Custom Routines Sync ---
  async getRoutines(userId) {
    const { data, error } = await supabase
      .from("routines")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: true });
    if (error) throw error;
    return data;
  },

  async createRoutine(userId, routine) {
    const { data, error } = await supabase
      .from("routines")
      .insert({
        user_id: userId,
        name: routine.name,
        category: routine.category,
        description: routine.description,
        difficulty: routine.difficulty,
        duration: routine.duration,
        steps: routine.steps
      })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async deleteRoutine(userId, routineId) {
    const { error } = await supabase
      .from("routines")
      .delete()
      .eq("id", routineId)
      .eq("user_id", userId);
    if (error) throw error;
  },

  // --- Focus Sessions Sync ---
  async getFocusSessions(userId) {
    const { data, error } = await supabase
      .from("focus_sessions")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data.map(log => ({
      id: log.id,
      taskTitle: log.task_title,
      duration: log.duration,
      completed: log.completed,
      timestamp: log.timestamp
    }));
  },

  async createFocusSession(userId, session) {
    const { data, error } = await supabase
      .from("focus_sessions")
      .insert({
        user_id: userId,
        task_title: session.taskTitle,
        duration: session.duration,
        completed: session.completed,
        timestamp: session.timestamp
      })
      .select()
      .single();
    if (error) throw error;
    return {
      id: data.id,
      taskTitle: data.task_title,
      duration: data.duration,
      completed: data.completed,
      timestamp: data.timestamp
    };
  },

  async clearFocusSessions(userId) {
    const { error } = await supabase
      .from("focus_sessions")
      .delete()
      .eq("user_id", userId);
    if (error) throw error;
  },

  // --- Weight Logs Sync ---
  async getWeights(userId) {
    const { data, error } = await supabase
      .from("weight_logs")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data.map(log => ({
      id: log.id,
      weight: log.weight,
      bodyFat: log.body_fat,
      date: log.date
    }));
  },

  async logWeight(userId, log) {
    const { data, error } = await supabase
      .from("weight_logs")
      .insert({
        user_id: userId,
        weight: log.weight,
        body_fat: log.bodyFat,
        date: log.date
      })
      .select()
      .single();
    if (error) throw error;
    return {
      id: data.id,
      weight: data.weight,
      bodyFat: data.body_fat,
      date: data.date
    };
  },

  // --- Body Measurements Sync ---
  async getMeasurements(userId) {
    const { data, error } = await supabase
      .from("body_measurements")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data.map(log => ({
      id: log.id,
      chest: log.chest,
      waist: log.waist,
      arms: log.arms,
      shoulders: log.shoulders,
      legs: log.legs,
      date: log.date
    }));
  },

  async logMeasurements(userId, log) {
    const { data, error } = await supabase
      .from("body_measurements")
      .insert({
        user_id: userId,
        chest: log.chest,
        waist: log.waist,
        arms: log.arms,
        shoulders: log.shoulders,
        legs: log.legs,
        date: log.date
      })
      .select()
      .single();
    if (error) throw error;
    return {
      id: data.id,
      chest: data.chest,
      waist: data.waist,
      arms: data.arms,
      shoulders: data.shoulders,
      legs: data.legs,
      date: data.date
    };
  },

  // --- Recovery Logs Sync ---
  async getRecoveryLogs(userId) {
    const { data, error } = await supabase
      .from("recovery_logs")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  },

  async logRecovery(userId, log) {
    const { data, error } = await supabase
      .from("recovery_logs")
      .insert({
        user_id: userId,
        score: log.score,
        date: log.date
      })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  // --- Nutrition (Meals) Sync ---
  async getMeals(userId) {
    const { data, error } = await supabase
      .from("meals")
      .select("*")
      .eq("user_id", userId)
      .order("id", { ascending: false });
    if (error) throw error;
    return data.map(m => ({
      id: m.id,
      name: m.name,
      category: m.category,
      calories: m.calories,
      protein: m.protein,
      carbs: m.carbs,
      fat: m.fat,
      time: m.time
    }));
  },

  async logMeal(userId, meal) {
    const { data, error } = await supabase
      .from("meals")
      .insert({
        user_id: userId,
        name: meal.name,
        category: meal.category,
        calories: meal.calories,
        protein: meal.protein,
        carbs: meal.carbs,
        fat: meal.fat,
        time: meal.time
      })
      .select()
      .single();
    if (error) throw error;
    return {
      id: data.id,
      name: data.name,
      category: data.category,
      calories: data.calories,
      protein: data.protein,
      carbs: data.carbs,
      fat: data.fat,
      time: data.time
    };
  },

  // --- Water Hydration Sync ---
  async getWaterCups(userId, dateString) {
    const { data, error } = await supabase
      .from("water_logs")
      .select("cups")
      .eq("user_id", userId)
      .eq("date", dateString)
      .maybeSingle();
    
    if (error) throw error;
    return data ? data.cups : 0;
  },

  async saveWaterCups(userId, dateString, cups) {
    const { data: existing, error: fetchError } = await supabase
      .from("water_logs")
      .select("id")
      .eq("user_id", userId)
      .eq("date", dateString)
      .maybeSingle();

    if (fetchError) throw fetchError;

    if (existing) {
      const { error } = await supabase
        .from("water_logs")
        .update({ cups })
        .eq("id", existing.id);
      if (error) throw error;
    } else {
      const { error } = await supabase
        .from("water_logs")
        .insert({
          user_id: userId,
          date: dateString,
          cups
        });
      if (error) throw error;
    }
  },

  // --- Claimed Challenges Sync ---
  async getClaimedChallenges(userId) {
    const { data, error } = await supabase
      .from("claimed_challenges")
      .select("challenge_id")
      .eq("user_id", userId);
    
    if (error) throw error;
    return data.map(ch => ch.challenge_id);
  },

  async claimChallenge(userId, challengeId) {
    const { error } = await supabase
      .from("claimed_challenges")
      .insert({
        user_id: userId,
        challenge_id: challengeId
      });
    if (error) throw error;
  },

  // --- User Settings & Shop Sync ---
  async getUserSettings(userId) {
    const { data, error } = await supabase
      .from("user_settings")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle();
    
    if (error) throw error;
    return data;
  },

  async saveUserSettings(userId, updates) {
    const { data: existing, error: fetchError } = await supabase
      .from("user_settings")
      .select("user_id")
      .eq("user_id", userId)
      .maybeSingle();

    if (fetchError) throw fetchError;

    if (existing) {
      const { error } = await supabase
        .from("user_settings")
        .update(updates)
        .eq("user_id", userId);
      if (error) throw error;
    } else {
      const { error } = await supabase
        .from("user_settings")
        .insert({
          user_id: userId,
          ...updates
        });
      if (error) throw error;
    }
  },

  // --- Knowledge Vault Notes Sync ---
  async getVaultEntries(userId) {
    const { data, error } = await supabase
      .from("knowledge_vault")
      .select("*")
      .eq("user_id", userId)
      .order("id", { ascending: false });
    
    if (error) throw error;
    return data.map(e => ({
      id: String(e.id),
      title: e.title,
      type: e.type,
      content: e.content,
      authorOrBook: e.author_or_book
    }));
  },

  async createVaultEntry(userId, entry) {
    const { data, error } = await supabase
      .from("knowledge_vault")
      .insert({
        user_id: userId,
        title: entry.title,
        type: entry.type,
        content: entry.content,
        author_or_book: entry.authorOrBook
      })
      .select()
      .single();
    if (error) throw error;
    return {
      id: String(data.id),
      title: data.title,
      type: data.type,
      content: data.content,
      authorOrBook: data.author_or_book
    };
  },

  async deleteVaultEntry(userId, entryId) {
    const { error } = await supabase
      .from("knowledge_vault")
      .delete()
      .eq("id", parseInt(entryId, 10))
      .eq("user_id", userId);
    if (error) throw error;
  },

  // --- Social Leaderboard & Peers Sync ---
  async getLeaderboard() {
    const { data, error } = await supabase
      .from("profiles")
      .select("name, xp, country_code, language_code")
      .order("xp", { ascending: false })
      .limit(10);
    
    if (error) throw error;
    return data.map(p => ({
      name: p.name || "Anonymous Monks",
      xp: p.xp || 0,
      countryCode: p.country_code || "US",
      languageCode: p.language_code || "en"
    }));
  }
};
