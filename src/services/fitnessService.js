import supabase from "./supabase";
import { EXERCISE_DATABASE } from "../features/fitness/tabs/library/exerciseData";

export const fitnessService = {
  // 1. Fetch all exercises (online-first, fallback to local)
  async getExercises() {
    try {
      const { data, error } = await supabase
        .from("exercises")
        .select("*")
        .order("name", { ascending: true });

      if (error) {
        console.warn("Error fetching exercises from Supabase, falling back to local database:", error.message);
        return EXERCISE_DATABASE;
      }
      
      if (!data || data.length === 0) {
        console.warn("No exercises found in Supabase table, falling back to local database.");
        return EXERCISE_DATABASE;
      }

      // Map snake_case SQL columns to camelCase JS state keys
      return data.map(dbEx => ({
        id: dbEx.id,
        name: dbEx.name,
        muscle: dbEx.muscle,
        equipment: dbEx.equipment,
        difficulty: dbEx.difficulty,
        location: dbEx.location,
        instructions: dbEx.instructions || [],
        primaryMuscles: dbEx.primary_muscles || [],
        secondaryMuscles: dbEx.secondary_muscles || [],
        animationType: dbEx.animation_type,
        dos: dbEx.dos || [],
        donts: dbEx.donts || []
      }));
    } catch (err) {
      console.warn("Failed to contact Supabase database, falling back to local database:", err.message);
      return EXERCISE_DATABASE;
    }
  },

  // 2. Save completed workout log and all sets to SQL
  async saveWorkout(userId, workoutPayload) {
    if (!userId) return null; // Guest user fallback

    try {
      // Step A: Fetch current exercise IDs to build a name-to-id mapping dictionary
      const { data: dbExercises, error: dbExError } = await supabase
        .from("exercises")
        .select("id, name");
      
      if (dbExError) throw dbExError;

      const exerciseIdMap = {};
      dbExercises.forEach(ex => {
        exerciseIdMap[ex.name.toLowerCase()] = ex.id;
      });

      // Step B: Insert the workout session row
      const { data: workoutRecord, error: workoutError } = await supabase
        .from("workouts")
        .insert({
          user_id: userId,
          notes: `Completed workout session: ${workoutPayload.name} - Duration: ${workoutPayload.durationMinutes} mins`
        })
        .select()
        .single();

      if (workoutError) throw workoutError;
      const workoutId = workoutRecord.id;

      // Step C: Build sets payload
      const setsToInsert = [];
      workoutPayload.exercises.forEach(ex => {
        const exId = exerciseIdMap[ex.name.toLowerCase()];
        if (exId) {
          ex.sets.forEach((set, sIdx) => {
            setsToInsert.push({
              workout_id: workoutId,
              exercise_id: exId,
              set_number: sIdx + 1,
              weight: Number(set.weight || 0),
              reps: Number(set.reps || 10),
              completed: true
            });
          });
        }
      });

      // Step D: Bulk insert sets
      if (setsToInsert.length > 0) {
        const { error: setsError } = await supabase
          .from("workout_sets")
          .insert(setsToInsert);

        if (setsError) throw setsError;
      }

      return workoutRecord;
    } catch (err) {
      console.error("Error saving workout to database:", err.message);
      throw err;
    }
  },

  // 3. Fetch completed workouts from SQL
  async getWorkouts(userId) {
    if (!userId) return [];
    try {
      const { data, error } = await supabase
        .from("workouts")
        .select(`
          id,
          session_date,
          notes,
          workout_sets (
            id,
            set_number,
            weight,
            reps,
            completed,
            exercises (
              name
            )
          )
        `)
        .eq("user_id", userId)
        .order("session_date", { ascending: false });

      if (error) {
        console.warn("Error fetching workouts from Supabase:", error.message);
        return [];
      }

      return data.map(w => {
        const exerciseGroups = {};
        if (w.workout_sets) {
          w.workout_sets.forEach(set => {
            const exName = set.exercises?.name || "Unknown Exercise";
            if (!exerciseGroups[exName]) {
              exerciseGroups[exName] = [];
            }
            exerciseGroups[exName].push({
              weight: Number(set.weight),
              reps: Number(set.reps),
              completed: set.completed
            });
          });
        }

        const exercisesList = Object.keys(exerciseGroups).map(name => ({
          name,
          sets: exerciseGroups[name]
        }));

        let durationMinutes = 30;
        const durMatch = w.notes?.match(/Duration: (\d+) mins/);
        if (durMatch) {
          durationMinutes = parseInt(durMatch[1], 10);
        }

        return {
          id: w.id,
          name: w.notes?.includes("Completed workout session:") 
            ? w.notes.split("Completed workout session:")[1].split("-")[0].trim() 
            : "Gym Workout",
          durationMinutes,
          exercises: exercisesList,
          date: new Date(w.session_date).toLocaleDateString()
        };
      });
    } catch (err) {
      console.warn("Failed to contact Supabase to fetch workouts:", err.message);
      return [];
    }
  }
};
