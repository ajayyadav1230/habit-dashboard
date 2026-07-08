import supabase from "./supabase";

export const goalService = {
  // --- Standard User Goals ---
  async getGoals(userId) {
    try {
      const { data, error } = await supabase
        .from("user_goals")
        .select("goals")
        .eq("user_id", userId)
        .maybeSingle();

      if (error) throw error;
      return data ? data.goals : [];
    } catch (err) {
      console.error("Error loading user goals from Supabase:", err.message);
      const saved = localStorage.getItem(`goals_${userId}`);
      return saved ? JSON.parse(saved) : [];
    }
  },

  async saveGoals(userId, goals) {
    try {
      const { data: existing, error: fetchError } = await supabase
        .from("user_goals")
        .select("id")
        .eq("user_id", userId)
        .maybeSingle();

      if (fetchError) throw fetchError;

      if (existing) {
        const { error } = await supabase
          .from("user_goals")
          .update({ goals })
          .eq("id", existing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("user_goals")
          .insert({ user_id: userId, goals });
        if (error) throw error;
      }
      localStorage.setItem(`goals_${userId}`, JSON.stringify(goals));
    } catch (err) {
      console.error("Error saving user goals to Supabase:", err.message);
      localStorage.setItem(`goals_${userId}`, JSON.stringify(goals));
    }
  },

  // --- AI Goal Roadmaps (GoalPilot) ---
  async getRoadmap(userId) {
    try {
      const { data, error } = await supabase
        .from("goal_roadmaps")
        .select("*")
        .eq("user_id", userId)
        .maybeSingle();

      if (error) throw error;
      
      if (data) {
        // Sync to localStorage cache
        if (data.roadmap) {
          localStorage.setItem(`goalpilot_roadmap_${userId}`, JSON.stringify(data.roadmap));
        }
        if (data.completed_task_ids) {
          localStorage.setItem(`goalpilot_completed_${userId}`, JSON.stringify(data.completed_task_ids));
        }
        if (data.imported_months) {
          localStorage.setItem(`goalpilot_imported_${userId}`, JSON.stringify(data.imported_months));
        }
        return data;
      } else {
        // No Supabase data, load from local storage
        const savedRoadmap = localStorage.getItem(`goalpilot_roadmap_${userId}`);
        const savedCompleted = localStorage.getItem(`goalpilot_completed_${userId}`);
        const savedImported = localStorage.getItem(`goalpilot_imported_${userId}`);
        
        if (savedRoadmap) {
          return {
            roadmap: JSON.parse(savedRoadmap),
            completed_task_ids: savedCompleted ? JSON.parse(savedCompleted) : [],
            imported_months: savedImported ? JSON.parse(savedImported) : []
          };
        }
        return null;
      }
    } catch (err) {
      console.error("Error loading goal roadmap from Supabase:", err.message);
      // Fallback to localStorage on error
      const savedRoadmap = localStorage.getItem(`goalpilot_roadmap_${userId}`);
      const savedCompleted = localStorage.getItem(`goalpilot_completed_${userId}`);
      const savedImported = localStorage.getItem(`goalpilot_imported_${userId}`);
      
      if (savedRoadmap) {
        return {
          roadmap: JSON.parse(savedRoadmap),
          completed_task_ids: savedCompleted ? JSON.parse(savedCompleted) : [],
          imported_months: savedImported ? JSON.parse(savedImported) : []
        };
      }
      return null;
    }
  },

  async saveRoadmap(userId, updates) {
    // 1. Always write updates to localStorage cache first
    try {
      if (updates.roadmap) {
        localStorage.setItem(`goalpilot_roadmap_${userId}`, JSON.stringify(updates.roadmap));
      }
      if (updates.completed_task_ids) {
        localStorage.setItem(`goalpilot_completed_${userId}`, JSON.stringify(updates.completed_task_ids));
      }
      if (updates.imported_months) {
        localStorage.setItem(`goalpilot_imported_${userId}`, JSON.stringify(updates.imported_months));
      }
    } catch (localErr) {
      console.error("Error saving roadmap to localStorage cache:", localErr);
    }

    // 2. Try to write to Supabase
    try {
      const { data: existing, error: fetchError } = await supabase
        .from("goal_roadmaps")
        .select("id")
        .eq("user_id", userId)
        .maybeSingle();

      if (fetchError) throw fetchError;

      if (existing) {
        const { error } = await supabase
          .from("goal_roadmaps")
          .update(updates)
          .eq("id", existing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("goal_roadmaps")
          .insert({ user_id: userId, ...updates });
        if (error) throw error;
      }
    } catch (err) {
      console.error("Error saving goal roadmap to Supabase (falling back to cache):", err.message);
    }
  },

  // Delete/Clear roadmap
  async clearRoadmap(userId) {
    try {
      localStorage.removeItem(`goalpilot_roadmap_${userId}`);
      localStorage.removeItem(`goalpilot_completed_${userId}`);
      localStorage.removeItem(`goalpilot_imported_${userId}`);
    } catch (localErr) {
      console.error("Error clearing roadmap from localStorage cache:", localErr);
    }

    try {
      const { error } = await supabase
        .from("goal_roadmaps")
        .delete()
        .eq("user_id", userId);
      if (error) throw error;
    } catch (err) {
      console.error("Error deleting goal roadmap from Supabase:", err.message);
    }
  }
};
