import supabase from "./supabase";

export const habitService = {
  // --- Habits ---
  async getHabits(userId) {
    const { data, error } = await supabase
      .from("habits")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: true });
    if (error) throw error;
    return data.map(h => ({
      habit_id: h.id,
      habit_name: h.habit_name,
      category: h.category,
      target_frequency: h.target_frequency,
      color: h.color
    }));
  },

  async createHabit(userId, habit) {
    const { data, error } = await supabase
      .from("habits")
      .insert({
        user_id: userId,
        habit_name: habit.habit_name,
        category: habit.category,
        target_frequency: habit.target_frequency,
        color: habit.color
      })
      .select()
      .single();
    if (error) throw error;
    return {
      habit_id: data.id,
      habit_name: data.habit_name,
      category: data.category,
      target_frequency: data.target_frequency,
      color: data.color
    };
  },

  async deleteHabit(userId, habitId) {
    const { error } = await supabase
      .from("habits")
      .delete()
      .eq("id", habitId)
      .eq("user_id", userId);
    if (error) throw error;
  },

  // --- Habit Logs (Tracking) ---
  async getTrackingLogs(userId) {
    const { data, error } = await supabase
      .from("habit_logs")
      .select("*")
      .eq("user_id", userId);
    if (error) throw error;
    return data.map(log => ({
      habit_id: log.habit_id,
      date: log.date,
      completed: log.completed,
      score: log.score
    }));
  },

  async toggleTrackingLog(userId, habitId, date, completed, score) {
    // Check if it already exists
    const { data: existing, error: fetchError } = await supabase
      .from("habit_logs")
      .select("*")
      .eq("user_id", userId)
      .eq("habit_id", habitId)
      .eq("date", date)
      .maybeSingle();

    if (fetchError) throw fetchError;

    if (existing) {
      const { error } = await supabase
        .from("habit_logs")
        .update({ completed, score })
        .eq("id", existing.id);
      if (error) throw error;
    } else {
      const { error } = await supabase
        .from("habit_logs")
        .insert({
          user_id: userId,
          habit_id: habitId,
          date,
          completed,
          score
        });
      if (error) throw error;
    }
  },

  // --- Challenges ---
  async getChallenges(userId) {
    const { data, error } = await supabase
      .from("challenges")
      .select("*")
      .eq("user_id", userId);
    if (error) throw error;
    return data;
  },

  async createChallenge(userId, challenge) {
    const { data, error } = await supabase
      .from("challenges")
      .insert({
        user_id: userId,
        title: challenge.title,
        target_days: challenge.target_days,
        current_day: 0,
        emoji: challenge.emoji
      })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async updateChallengeDay(userId, challengeId, currentDay) {
    const { error } = await supabase
      .from("challenges")
      .update({ current_day: currentDay })
      .eq("id", challengeId)
      .eq("user_id", userId);
    if (error) throw error;
  },

  async deleteChallenge(userId, challengeId) {
    const { error } = await supabase
      .from("challenges")
      .delete()
      .eq("id", challengeId)
      .eq("user_id", userId);
    if (error) throw error;
  },

  // --- Habit Stacks Sync ---
  async getHabitStacks(userId) {
    const { data, error } = await supabase
      .from("habit_stacks")
      .select("*")
      .eq("user_id", userId);
    if (error) throw error;
    return data.map(s => ({
      id: String(s.id),
      trigger: s.trigger_habit,
      target: s.target_habit
    }));
  },

  async createHabitStack(userId, stack) {
    const { data, error } = await supabase
      .from("habit_stacks")
      .insert({
        user_id: userId,
        trigger_habit: stack.trigger,
        target_habit: stack.target
      })
      .select()
      .single();
    if (error) throw error;
    return {
      id: String(data.id),
      trigger: data.trigger_habit,
      target: data.target_habit
    };
  },

  async deleteHabitStack(userId, stackId) {
    const { error } = await supabase
      .from("habit_stacks")
      .delete()
      .eq("id", parseInt(stackId, 10))
      .eq("user_id", userId);
    if (error) throw error;
  },

  // --- Routine Scores Sync ---
  async getRoutineScore(userId, dateStr) {
    const { data, error } = await supabase
      .from("routine_scores")
      .select("score")
      .eq("user_id", userId)
      .eq("date", dateStr)
      .maybeSingle();
    if (error) throw error;
    return data ? data.score : null;
  },

  async saveRoutineScore(userId, dateStr, score) {
    const { data: existing, error: fetchError } = await supabase
      .from("routine_scores")
      .select("id")
      .eq("user_id", userId)
      .eq("date", dateStr)
      .maybeSingle();

    if (fetchError) throw fetchError;

    if (existing) {
      const { error } = await supabase
        .from("routine_scores")
        .update({ score })
        .eq("id", existing.id);
      if (error) throw error;
    } else {
      const { error } = await supabase
        .from("routine_scores")
        .insert({
          user_id: userId,
          date: dateStr,
          score
        });
      if (error) throw error;
    }
  }
};
