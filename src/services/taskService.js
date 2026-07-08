import supabase from "./supabase";

export const taskService = {
  async getTasks(userId) {
    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  },

  async createTask(userId, task) {
    const { data, error } = await supabase
      .from("tasks")
      .insert({
        user_id: userId,
        title: task.title,
        due_date: task.due_date,
        priority: task.priority,
        completed: task.completed || false
      })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async updateTask(userId, taskId, updates) {
    const { data, error } = await supabase
      .from("tasks")
      .update(updates)
      .eq("id", taskId)
      .eq("user_id", userId)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async deleteTask(userId, taskId) {
    const { error } = await supabase
      .from("tasks")
      .delete()
      .eq("id", taskId)
      .eq("user_id", userId);
    if (error) throw error;
  }
};
