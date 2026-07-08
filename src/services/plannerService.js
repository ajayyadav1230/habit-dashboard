import supabase from "./supabase";

export const plannerService = {
  // Fetch planner schedule for a specific user and date
  async getPlannerSchedule(userId, dateStr) {
    try {
      const { data, error } = await supabase
        .from("planner_schedules")
        .select("*")
        .eq("user_id", userId)
        .eq("date", dateStr)
        .maybeSingle();

      if (error) throw error;
      return data || null;
    } catch (err) {
      console.error("Error fetching planner schedule from Supabase:", err.message);
      return null;
    }
  },

  // Save/Upsert planner schedule details (items, timeblocks, priorities, completion)
  async savePlannerSchedule(userId, dateStr, updates) {
    try {
      const { data: existing, error: fetchError } = await supabase
        .from("planner_schedules")
        .select("id")
        .eq("user_id", userId)
        .eq("date", dateStr)
        .maybeSingle();

      if (fetchError) throw fetchError;

      if (existing) {
        const { error } = await supabase
          .from("planner_schedules")
          .update(updates)
          .eq("id", existing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("planner_schedules")
          .insert({
            user_id: userId,
            date: dateStr,
            ...updates
          });
        if (error) throw error;
      }
    } catch (err) {
      console.error("Error saving planner schedule to Supabase:", err.message);
      throw err;
    }
  }
};
