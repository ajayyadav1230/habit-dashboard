import supabase from "./supabase";

// Unified Gemini execution router supporting both local API Key calls and secure Edge Functions
async function callGemini(prompt, action, payload = {}) {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (apiKey) {
    // 1. Direct local API Key call
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      }
    );
    const data = await res.json();
    if (data.error) throw new Error(data.error.message);
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
    return text.replace(/```json|```/g, "").trim();
  } else {
    // 2. Fall back to secure Supabase Edge Function
    const { data, error } = await supabase.functions.invoke("gemini-coach", {
      body: { action, ...payload }
    });
    if (error) throw error;
    if (data) {
      if (typeof data === "string") {
        return data.replace(/```json|```/g, "").trim();
      }
      return JSON.stringify(data);
    }
    throw new Error("No data returned from Edge Function");
  }
}

export const aiService = {
  async askCoach(summary, question) {
    const prompt = `You are a blunt, encouraging personal habit coach. Answer the user's question directly in 2-4 short sentences using their actual data. No markdown formatting.
My habit data:
${summary}

Question: ${question}`;

    try {
      const responseText = await callGemini(prompt, "chat", { summary, question });
      return responseText || "I couldn't generate an answer right now.";
    } catch (e) {
      // Fallback if both direct fetch and edge functions fail
      console.warn("Gemini askCoach failed, trying legacy edge function fallback:", e);
      const { data, error } = await supabase.functions.invoke("ai-coach", {
        body: {
          max_tokens: 400,
          system: "You are a blunt, encouraging personal habit coach. Answer the user's question about their habit data directly in 2-4 short sentences. Be specific and reference their actual data. No markdown formatting.",
          messages: [{ role: "user", content: `My habit data:\n${summary}\n\nQuestion: ${question}` }]
        }
      });
      if (error) throw error;
      return data.content?.map(c => c.text || "").join("") || "I couldn't generate an answer right now.";
    }
  },

  async generateWeeklyReview(habits, tracking) {
    const summary = habits
      .map((h) => {
        const rows = tracking.filter((t) => String(t.habit_id) === String(h.habit_id)).slice(-7);
        const done = rows.filter((t) => t.completed).length;
        return `${h.habit_name}: ${done}/${rows.length} this week`;
      })
      .join("\n");
    const completedCount = tracking.filter(t => t.completed).length;
    const weeklyScore = tracking.length ? Math.round((completedCount / tracking.length) * 100) : 0;

    const prompt = `Weekly habit data:
${summary}
Overall completion rate: ${weeklyScore}%.

Return ONLY a valid JSON object (no markdown formatting, no code fences, no extra text) with this structure:
{"completion": ${weeklyScore}, "bestHabit": "string", "worstHabit": "string", "recommendation": "one concrete advice sentence"}`;

    try {
      const resText = await callGemini(prompt, "weekly-review", { summary, weeklyScore });
      return JSON.parse(resText);
    } catch (e) {
      console.warn("Gemini weekly review failed, fall back to offline heuristics:", e);
      
      // Calculate real stats dynamically for the offline review card
      let bestHabit = "None";
      let worstHabit = "None";
      let bestRate = -1;
      let worstRate = 101;

      habits.forEach(h => {
        const logs = tracking.filter(t => String(t.habit_id) === String(h.habit_id)).slice(-7);
        if (logs.length === 0) return;
        const done = logs.filter(t => t.completed).length;
        const rate = Math.round((done / logs.length) * 100);
        if (rate > bestRate) {
          bestRate = rate;
          bestHabit = h.habit_name;
        }
        if (rate < worstRate) {
          worstRate = rate;
          worstHabit = h.habit_name;
        }
      });

      let recommendation = "Stack your weakest habit right after your strongest daily routine.";
      const worstHabitObj = habits.find(h => h.habit_name === worstHabit);
      if (worstHabitObj) {
        const cat = worstHabitObj.category;
        if (cat === "Fitness") recommendation = `Schedule your next ${worstHabit} session in the morning to lock in consistent physical momentum.`;
        else if (cat === "Productivity") recommendation = `Try breaking down ${worstHabit} into a 25-minute Pomodoro block to reduce friction.`;
        else if (cat === "Mindfulness") recommendation = `Set a recurring phone alert for ${worstHabit} at a transition time like right after lunch.`;
        else if (cat === "Wellness" || cat === "Nutrition") recommendation = `Prepare details in advance to lower the friction of executing your ${worstHabit} habit.`;
      }

      return {
        completion: weeklyScore,
        bestHabit: bestHabit !== "None" ? `${bestHabit} (${bestRate}% check-in)` : "N/A",
        worstHabit: worstHabit !== "None" ? `${worstHabit} (${worstRate}% check-in)` : "N/A",
        recommendation
      };
    }
  },

  async generateSuggestions(habits) {
    const list = habits.map(h => `${h.habit_name} (${h.category})`).join(", ") || "none yet";
    const prompt = `My current habits: ${list}.

Suggest exactly 3 NEW habits that complement my current list. Return ONLY a valid JSON array of objects (no markdown code blocks or code fences, no extra commentary) with this structure:
[{"habit_name": "...", "category": "...", "reason": "..."}]`;

    try {
      const resText = await callGemini(prompt, "suggest-habits", { currentHabits: list });
      return JSON.parse(resText);
    } catch (e) {
      console.warn("Gemini suggestions failed, falling back to smart recommendations:", e);
      
      const candidates = [
        { habit_name: "Sleep Before 11 PM", category: "Wellness", reason: "Improves daily cognitive function & recovery." },
        { habit_name: "Drink 3L Water", category: "Nutrition", reason: "Ensures cellular hydration and muscle stamina." },
        { habit_name: "Read 10 Pages", category: "Learning", reason: "Fosters steady intellectual growth over time." },
        { habit_name: "10-Min Mindfulness Breathing", category: "Mindfulness", reason: "Relieves daily stress and helps with mental clarity." },
        { habit_name: "Daily Plan Review", category: "Productivity", reason: "Keeps critical goals aligned with your planner." },
        { habit_name: "Strengths Resistance Training", category: "Fitness", reason: "Enhances bone density and physical endurance." }
      ];

      // Filter out habits already tracked
      const filtered = candidates.filter(cand => 
        !habits.some(h => h.habit_name.toLowerCase().includes(cand.habit_name.toLowerCase()))
      );

      // Return up to 3 complementary suggestions
      return filtered.slice(0, 3);
    }
  },

  async generateRoadmap(goal, profile) {
    const prompt = `You are an expert project manager, technical educator, and coach. Generate a personalized execution system and learning curriculum for this goal: "${goal}".
User profile details:
- Skill level: ${profile.skillLevel}
- Availability: ${profile.timeCommitment}
- Target Deadline: ${profile.deadline}
- Primary language: ${profile.language}

Return ONLY a valid JSON object (no markdown formatting, no code fences, no extra text) with this structure:
{
  "goal": "${goal}",
  "category": "Career/Wellness/Mindfulness/Other",
  "difficulty": "Beginner/Intermediate/Advanced",
  "estimated_total_hours": 120,
  "required_skills": ["string"],
  "milestones": [
    {
      "month": 1,
      "title": "string",
      "description": "string",
      "tasks": [
        {
          "task_name": "string",
          "estimated_hours": 10,
          "theory_content": "Detailed educational guide containing core concepts, theories, definitions, and summaries of what the user needs to know for this task, so they can learn it directly inside the app.",
          "resources": ["string"]
        }
      ],
      "project_suggestion": {
        "title": "string",
        "description": "string"
      },
      "assessment": {
        "quiz_title": "string",
        "questions": [
          {
            "question_text": "string",
            "options": ["string", "string", "string"],
            "correct_index": 0
          }
        ]
      }
    }
  ]
}`;

    try {
      const resText = await callGemini(prompt, "generate-roadmap", { goal, profile });
      return JSON.parse(resText);
    } catch (e) {
      console.warn("Gemini generateRoadmap failed, falling back to smart local roadmaps:", e);
      
      const lower = goal.toLowerCase();
      let category = "Skill building";
      let difficulty = profile.skillLevel || "Intermediate";
      let estimated_total_hours = 120;
      let required_skills = ["Foundational Concepts", "Practical Application", "Problem Solving"];
      let milestones;

      if (lower.includes("data") || lower.includes("python") || lower.includes("science")) {
        category = "Career Growth";
        required_skills = ["Python Syntax", "Pandas DataFrames", "Data Wrangling", "Scikit-Learn ML"];
        milestones = [
          {
            month: 1,
            title: "Python Core & Logic Syntax",
            description: "Master variables, loops, control structures, and basic algorithms.",
            tasks: [
              {
                task_name: "Complete Python syntax exercises",
                estimated_hours: 20,
                theory_content: "Python syntax focuses on clean code and readability:\n1. Whitespace Indentation: Scopes are defined by indent spaces instead of curly braces. Incorrect spacing raises IndentationError.\n2. Variables & Dynamic Typing: Declare values directly (e.g. x = 10) without writing explicit type declarations.\n3. Sequences: Lists ([1, 2]), Tuples ((1, 2)), and Dictionaries ({'a': 1}) form the core collections.",
                resources: ["Kaggle Python course", "Python Crash Course Book"]
              },
              {
                task_name: "Write 10 scripts handling data inputs",
                estimated_hours: 15,
                theory_content: "Input handling lets scripts process external files or keystrokes:\n1. input() function: Reads text input streams from standard console buffers.\n2. Casting: Input always returns strings; cast immediately to numbers (e.g., int(), float()) before performing calculations.\n3. Exception Blocks: Use 'try-except ValueError' blocks to catch parsing errors from malformed input strings.",
                resources: ["RealPython.com Tutorials"]
              }
            ],
            project_suggestion: { title: "Custom Calculator Script", description: "Build a modular calculator that processes basic math functions." },
            assessment: {
              quiz_title: "Python Syntax Checkup",
              questions: [
                {
                  question_text: "How do you declare a functional scope block in Python?",
                  options: ["Using curly braces {}", "Using double tabs or 4 indent spaces", "Using a semicolon ;"],
                  correct_index: 1
                },
                {
                  question_text: "What type does the built-in input() function return?",
                  options: ["Integer", "Float", "String"],
                  correct_index: 2
                }
              ]
            }
          },
          {
            month: 2,
            title: "Data Structures & Pandas/NumPy",
            description: "Learn tabular data processing and mathematical vectors.",
            tasks: [
              {
                task_name: "Learn Pandas DataFrame operations",
                estimated_hours: 25,
                theory_content: "Pandas is the leading library for tabular data analytics:\n1. Series vs DataFrame: A Series is a 1D column; a DataFrame is a 2D table.\n2. Locators: df.loc[] uses row labels/column names; df.iloc[] uses integer indices.\n3. Aggregations: df.groupby('col').mean() splits data into categories, applies statistical operations, and builds summary reports.",
                resources: ["Pandas Official Getting Started Guide"]
              },
              {
                task_name: "Clean three datasets from Kaggle",
                estimated_hours: 20,
                theory_content: "Data cleaning (Wrangling) is 80% of a Data Scientist's job:\n1. Missing Values: Use df.fillna(value) to input defaults, or df.dropna() to remove incomplete records.\n2. Duplicate Records: df.drop_duplicates() identifies and purges exact replicas.\n3. Outliers: Filter values outside Z-score thresholds or IQR (Interquartile Range) limits.",
                resources: ["Kaggle Titanic Dataset cleaning walkthrough"]
              }
            ],
            project_suggestion: { title: "Exploratory Data Analysis Report", description: "Analyze global sales statistics using Pandas and Matplotlib." },
            assessment: {
              quiz_title: "Pandas Data Analytics Quiz",
              questions: [
                {
                  question_text: "Which Pandas method removes duplicate rows from a DataFrame?",
                  options: ["df.drop_duplicates()", "df.remove_twins()", "df.clean_duplicates()"],
                  correct_index: 0
                },
                {
                  question_text: "What is the difference between loc and iloc in Pandas?",
                  options: ["loc is label-based, iloc is integer index-based", "loc handles columns, iloc handles rows", "loc is faster than iloc"],
                  correct_index: 0
                }
              ]
            }
          },
          {
            month: 3,
            title: "Machine Learning Foundations",
            description: "Implement supervised regressions and classifications.",
            tasks: [
              {
                task_name: "Implement Scikit-Learn linear regression",
                estimated_hours: 30,
                theory_content: "Linear Regression fits a straight line matching y = mx + c to predict continuous outputs:\n1. Features vs Target: X contains input variables; y represents the numeric prediction goal.\n2. Validation Split: Use train_test_split() to train on 80% of records and validate accuracy on the remaining 20%.\n3. Evaluation metrics: Mean Absolute Error (MAE) and R² score measure model fit variance.",
                resources: ["StatQuest Machine Learning videos"]
              }
            ],
            project_suggestion: { title: "Housing Price Prediction model", description: "Train a Random Forest regressor to estimate real estate valuations." },
            assessment: {
              quiz_title: "Scikit-Learn ML Test",
              questions: [
                {
                  question_text: "What is the correct purpose of train_test_split()?",
                  options: ["Combines two datasets", "Splits data into training sets and testing/validation sets", "Cleans missing numbers"],
                  correct_index: 1
                }
              ]
            }
          }
        ];
      } else if (lower.includes("saas") || lower.includes("business") || lower.includes("startup") || lower.includes("money")) {
        category = "Business & Wealth";
        required_skills = ["Market Discovery", "MVP Scoping", "User Acquisition", "Growth Hacking"];
        milestones = [
          {
            month: 1,
            title: "Market Validation & Pitch Deck",
            description: "Verify demand, user pain points, and define USP.",
            tasks: [
              {
                task_name: "Interview 10 potential customers",
                estimated_hours: 20,
                theory_content: "Customer interviews discover actual workflows and bottlenecks:\n1. Avoid Pitching: Don't ask 'would you buy this?'. Ask 'how do you solve this problem today?'\n2. Concrete History: Focus on past behavior rather than future hypotheses. Ask for actual pricing they paid.\n3. USP Identification: Define a Unique Value Proposition that is 10x better than existing setups.",
                resources: ["The Mom Test Book", "Y Combinator Startup School"]
              }
            ],
            project_suggestion: { title: "One-Page Landing Page", description: "Build a landing page with a waitlist email submission box." },
            assessment: {
              quiz_title: "Validation checkup",
              questions: [
                {
                  question_text: "According to 'The Mom Test', which question is the best to ask?",
                  options: ["Would you buy a tool that automated your reports?", "How do you generate and file reports today?", "How much would you pay for a report writer?"],
                  correct_index: 1
                }
              ]
            }
          },
          {
            month: 2,
            title: "MVP Development",
            description: "Develop the core feature set of the software.",
            tasks: [
              {
                task_name: "Build database models & user auth",
                estimated_hours: 45,
                theory_content: "Minimum Viable Product (MVP) focuses on building only what solves the primary issue:\n1. Core Flow: Implement user registration, data submission, and display dashboard.\n2. Tech Stack: Use established boilerplates (Next.js/Vite, Supabase/Firebase) to skip configuration overhead.\n3. Security: Encrypt passwords, structure databases to separate user records securely.",
                resources: ["SaaS Boilerplate documentation"]
              }
            ],
            project_suggestion: { title: "Barebones SaaS MVP", description: "Create a simple dashboard where users can submit and store records." },
            assessment: {
              quiz_title: "MVP Architecture Quiz",
              questions: [
                {
                  question_text: "What is the primary purpose of an MVP?",
                  options: ["To release a perfect, fully-featured application", "To launch the minimum code needed to solve the customer's problem and start learning", "To spend 12 months developing features"],
                  correct_index: 1
                }
              ]
            }
          },
          {
            month: 3,
            title: "Beta Launch & Outreach",
            description: "Secure first paying clients and collect feedback.",
            tasks: [
              {
                task_name: "Cold outreach to 100 targets",
                estimated_hours: 30,
                theory_content: "Cold outreach helps you secure your first 10 beta testers:\n1. Hyper-Personalization: Research each target's background, mention a specific detail, and explain how you resolve a problem they face.\n2. Keep it Short: Limit emails to 4-5 sentences outlining value, USP, and a clear call-to-action.\n3. Follow up: Send up to 2 polite follow-up messages spaced 4 days apart.",
                resources: ["IndieHackers marketing tutorials"]
              }
            ],
            project_suggestion: { title: "Product Hunt Release", description: "Launch your SaaS MVP on Product Hunt and startup directories." },
            assessment: {
              quiz_title: "Outreach & Marketing Quiz",
              questions: [
                {
                  question_text: "What is the key rule of a successful cold email?",
                  options: ["Write a 10-paragraph essay about your MVP features", "Keep it short, highly personalized, and add a single call-to-action", "Send 20 follow-ups every day"],
                  correct_index: 1
                }
              ]
            }
          }
        ];
      } else if (lower.includes("fit") || lower.includes("weight") || lower.includes("lose") || lower.includes("muscle") || lower.includes("run")) {
        category = "Wellness & Health";
        required_skills = ["Calorie Calculation", "Hypertrophy Programming", "Sleep Mechanics", "Recovery Tracking"];
        milestones = [
          {
            month: 1,
            title: "Nutrition & Movement Baseline",
            description: "Track caloric macros and establish daily step goals.",
            tasks: [
              {
                task_name: "Log meals to check baseline macros",
                estimated_hours: 15,
                theory_content: "Nutrition is 70% of fitness outcomes:\n1. Calorie Deficit/Surplus: To lose weight, consume fewer calories than TDEE (Total Daily Energy Expenditure). To gain muscle, eat in a surplus.\n2. Macronutrients: Split intake into Protein (4 kcal/g, builds muscle), Carbohydrates (4 kcal/g, supplies energy), and Fats (9 kcal/g, regulates hormones).\n3. TDEE calculation: Calculated using age, weight, and activity multipliers.",
                resources: ["MyFitnessPal Macro Guide"]
              },
              {
                task_name: "Log 3 active walks per week",
                estimated_hours: 12,
                theory_content: "NEAT (Non-Exercise Activity Thermogenesis) is critical:\n1. Walking: Promotes caloric burn without raising cortisol levels or exhausting central nervous systems.\n2. Recovery: Promotes blood flow, washing out lactic acid buildup from intense training sessions.\n3. Goal: Aim for a baseline of 8,000 to 10,000 steps daily.",
                resources: ["HabitOS fitness dashboard"]
              }
            ],
            project_suggestion: { title: "7-Day Meal Prepping Plan", description: "Cook and portion out 14 high-protein baseline meals in advance." },
            assessment: {
              quiz_title: "Nutrition Foundations Quiz",
              questions: [
                {
                  question_text: "What macronutrient is responsible for building and repairing muscle tissue?",
                  options: ["Carbohydrates", "Protein", "Fats"],
                  correct_index: 1
                },
                {
                  question_text: "What does TDEE stand for in fitness?",
                  options: ["Total Daily Energy Expenditure", "Target Daily Exercise Effort", "Total Diet Efficiency Estimate"],
                  correct_index: 0
                }
              ]
            }
          },
          {
            month: 2,
            title: "Resistance & Cardio Progression",
            description: "Build muscle tone and enhance heart rate zones.",
            tasks: [
              {
                task_name: "Log 3 resistance workouts weekly",
                estimated_hours: 20,
                theory_content: "Resistance training prevents muscle loss during fat burn:\n1. Progressive Overload: Gradually increase weights, reps, or sets over time to challenge the muscles.\n2. Compound Movements: Prioritize squats, deadlifts, and presses that engage multiple joints.\n3. Hypertrophy Range: Perform sets of 6 to 15 reps, resting 2 minutes between sets.",
                resources: ["Athlean-X workout splits for beginners"]
              }
            ],
            project_suggestion: { title: "5K Baseline Run", description: "Run 5 kilometers continuously at a conversational pace." },
            assessment: {
              quiz_title: "Progression & Overload Quiz",
              questions: [
                {
                  question_text: "What is progressive overload?",
                  options: ["Lifting the exact same weights forever", "Gradually increasing weights, sets, or reps to keep challenging muscles", "Working out 7 hours daily"],
                  correct_index: 1
                }
              ]
            }
          },
          {
            month: 3,
            title: "Habit Solidification & Sleep",
            description: "Optimize recovery metrics and sleep depth.",
            tasks: [
              {
                task_name: "Maintain an 8-hour sleep schedule",
                estimated_hours: 10,
                theory_content: "Sleep is where the body rebuilds muscle fibers and regulates hormones:\n1. Sleep Stages: Deep sleep releases growth hormones; REM sleep restores cognitive functions.\n2. Hygiene: Dim lights 60 minutes before bed, avoid screens, and maintain cool temperatures (65-68°F).\n3. Consistency: Go to bed and wake up at the same time daily to synchronize circadian rhythms.",
                resources: ["Why We Sleep Book by Matthew Walker"]
              }
            ],
            project_suggestion: { title: "28-Day Consistency Challenge", description: "Check off 100% of your primary daily habits for 4 consecutive weeks." },
            assessment: {
              quiz_title: "Recovery & Sleep Science",
              questions: [
                {
                  question_text: "Which sleep stage is most responsible for physical muscle repair?",
                  options: ["REM sleep", "Deep sleep", "Light sleep"],
                  correct_index: 1
                }
              ]
            }
          }
        ];
      } else {
        // General default roadmap template
        milestones = [
          {
            month: 1,
            title: "Foundations & Vocabulary",
            description: "Master primary concepts and establish learning habits.",
            tasks: [
              {
                task_name: "Read introductory materials",
                estimated_hours: 20,
                theory_content: "Establishing clear baseline parameters is critical:\n1. Identify Core Concepts: Write down key definitions and vocabulary.\n2. Map Out Scope: Define what is in-scope and what you can ignore for now.\n3. Form Habits: Commit to studying at the same time and place every day.",
                resources: ["Google/YouTube initial tutorials"]
              }
            ],
            project_suggestion: { title: "Initial Summary Draft", description: "Write a 500-word digest explaining key terminology." },
            assessment: {
              quiz_title: "Foundational Baseline Checkup",
              questions: [
                {
                  question_text: "What is the primary focus of establishing a baseline?",
                  options: ["To skip all basic steps", "To map scope, core vocabulary, and build learning routines", "To buy advanced machinery"],
                  correct_index: 1
                }
              ]
            }
          },
          {
            month: 2,
            title: "Core Mechanics & Practice",
            description: "Apply concepts to small practical tasks.",
            tasks: [
              {
                task_name: "Solve basic practice problems",
                estimated_hours: 30,
                theory_content: "Practice bridges the gap between passive reading and active execution:\n1. Spaced Repetition: Review concepts periodically to cement long-term memory.\n2. Hands-on Execution: Practice solving problems without looking at guides.\n3. Fail Fast: Document your mistakes and analyze where your understanding failed.",
                resources: ["Industry standard practice websites"]
              }
            ],
            project_suggestion: { title: "First Practical Project", description: "Construct a working test assembly of the goal concepts." },
            assessment: {
              quiz_title: "Practice Mechanics Quiz",
              questions: [
                {
                  question_text: "How does spaced repetition benefit learning?",
                  options: ["It makes you forget things faster", "It strengthens long-term memory by reviewing concepts at spaced intervals", "It has no effect on learning"],
                  correct_index: 1
                }
              ]
            }
          },
          {
            month: 3,
            title: "Polish & Scale",
            description: "Advance to complex topics and finalize output.",
            tasks: [
              {
                task_name: "Troubleshoot advanced workflows",
                estimated_hours: 35,
                theory_content: "Scaling requires solidifying advanced mechanics:\n1. Edge Cases: Analyze complex scenarios where basic rules break.\n2. Optimization: Refactor your workflow to make it faster and more efficient.\n3. Peer Review: Share your work and seek constructive feedback.",
                resources: ["Advanced guides and forums"]
              }
            ],
            project_suggestion: { title: "Final Completed Goal Portfolio", description: "Package your milestone results into a shareable demo." },
            assessment: {
              quiz_title: "Final Completion Test",
              questions: [
                {
                  question_text: "What is the final stage of completing a learning goal?",
                  options: ["Packaging results into a shareable demo or portfolio", "Starting over from scratch immediately", "Stopping all practice completely"],
                  correct_index: 0
                }
              ]
            }
          }
        ];
      }

      return {
        goal,
        category,
        difficulty,
        estimated_total_hours,
        required_skills,
        milestones
      };
    }
  },

  async rescheduleRoadmap(currentRoadmap, userMessage) {
    const prompt = `You are an adaptive AI project manager.
Based on the user's request: "${userMessage}", adjust the following roadmap:
${JSON.stringify(currentRoadmap)}

Return ONLY the updated JSON roadmap matching the same structure. Do not include markdown fences.`;

    try {
      const resText = await callGemini(prompt, "reschedule-roadmap", { currentRoadmap, userMessage });
      return JSON.parse(resText);
    } catch (e) {
      console.warn("Gemini rescheduleRoadmap failed, fallback to local adjustments:", e);
      // Heuristically adjust the roadmap locally
      const updated = { ...currentRoadmap };
      const msg = userMessage.toLowerCase();
      if (msg.includes("30 mins") || msg.includes("less time") || msg.includes("short")) {
        updated.estimated_total_hours = Math.round(updated.estimated_total_hours * 0.7);
        updated.milestones = updated.milestones.map(m => ({
          ...m,
          tasks: m.tasks.map(t => ({
            ...t,
            estimated_hours: Math.round(t.estimated_hours * 0.7)
          }))
        }));
      } else if (msg.includes("more time") || msg.includes("advanced") || msg.includes("harder")) {
        updated.estimated_total_hours = Math.round(updated.estimated_total_hours * 1.3);
      }
      return updated;
    }
  }
};
