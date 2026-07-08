export const EXERCISE_DATABASE = [
  // --- CHEST ---
  {
    name: "Bench Press",
    muscle: "Chest",
    equipment: "Barbell",
    difficulty: "Intermediate",
    location: "Gym",
    instructions: [
      "Lie flat on the bench, feet flat on the floor.",
      "Grip the bar slightly wider than shoulder-width.",
      "Lower the bar slowly to your chest at nipple line.",
      "Push the bar back up explosively while keeping shoulders retracted."
    ],
    primaryMuscles: ["Chest"],
    secondaryMuscles: ["Triceps", "Shoulders"],
    animationType: "press",
    dos: [
      "Keep feet flat on the floor for core stability.",
      "Bring the bar down to your mid-chest (nipple line).",
      "Keep your shoulders pulled back and down."
    ],
    donts: [
      "Don't bounce the bar off your ribcage.",
      "Avoid flaring elbows straight out; keep them at 45 degrees.",
      "Don't lift your hips or lower back off the bench."
    ]
  },
  {
    name: "Incline Dumbbell Press",
    muscle: "Chest",
    equipment: "Dumbbells",
    difficulty: "Intermediate",
    location: "Home/Gym",
    instructions: [
      "Set an incline bench to 30-45 degrees.",
      "Hold dumbbells at shoulder height with palms facing forward.",
      "Press the weights upward until arms are extended.",
      "Lower back down slowly to stretch upper chest."
    ],
    primaryMuscles: ["Chest"],
    secondaryMuscles: ["Shoulders", "Triceps"],
    animationType: "press",
    dos: [
      "Keep bench angle at 30-45 degrees to target upper chest.",
      "Press dumbbells in a slight inward arc above you.",
      "Control the descent for a full chest stretch."
    ],
    donts: [
      "Don't allow the dumbbells to collide at the top.",
      "Avoid arching your lower back to force up the weight.",
      "Don't use a bench angle steeper than 45 degrees (targets shoulders instead)."
    ]
  },
  {
    name: "Standard Push-up",
    muscle: "Chest",
    equipment: "Bodyweight",
    difficulty: "Beginner",
    location: "Home",
    instructions: [
      "Place hands slightly wider than shoulder-width, toes on the floor.",
      "Keep your body in a straight line from head to heels.",
      "Lower your chest until it almost touches the floor, elbows at 45 degrees.",
      "Push through your hands to return to the starting position."
    ],
    primaryMuscles: ["Chest"],
    secondaryMuscles: ["Triceps", "Shoulders", "Core"],
    animationType: "pushup",
    dos: [
      "Keep your neck neutral, looking slightly ahead.",
      "Engage your abs and glutes to keep your body straight.",
      "Lower yourself until your chest is an inch from the floor."
    ],
    donts: [
      "Don't let your hips sag down or stick up in the air.",
      "Avoid flaring elbows out in a 'T' shape.",
      "Don't do half reps; lock out elbows at the top."
    ]
  },
  {
    name: "Chest Dips",
    muscle: "Chest",
    equipment: "Bodyweight",
    difficulty: "Intermediate",
    location: "Gym",
    instructions: [
      "Grip parallel bars and lift your body, arms locked.",
      "Lean your torso slightly forward to target the chest.",
      "Lower your body by bending elbows until shoulders are below elbows.",
      "Press back up to lock out your arms."
    ],
    primaryMuscles: ["Chest"],
    secondaryMuscles: ["Triceps", "Shoulders"],
    animationType: "dip",
    dos: [
      "Lean your torso slightly forward (about 15 degrees).",
      "Keep elbows tucked close to your body.",
      "Go down until shoulders are slightly below elbow level."
    ],
    donts: [
      "Don't shrug shoulders up; keep neck long and shoulders active.",
      "Avoid upright posture (targets triceps instead of chest).",
      "Don't lock elbows aggressively or snap them at the top."
    ]
  },
  {
    name: "Dumbbell Chest Flyes",
    muscle: "Chest",
    equipment: "Dumbbells",
    difficulty: "Beginner",
    location: "Home/Gym",
    instructions: [
      "Lie flat on a bench, dumbbells held above chest with elbows slightly bent.",
      "Lower dumbbells in a wide arc until you feel a stretch in your chest.",
      "Squeeze chest muscles to raise weights back along the same path."
    ],
    primaryMuscles: ["Chest"],
    secondaryMuscles: ["Shoulders"],
    animationType: "fly",
    dos: [
      "Keep a slight, fixed bend in your elbows (approx 15°).",
      "Focus on hugging a wide tree rather than pressing.",
      "Keep your shoulder blades retracted on the bench."
    ],
    donts: [
      "Don't turn it into a press by bending elbows too much.",
      "Avoid lowering weights past shoulder level (strains joints).",
      "Don't bang weights together at the peak contraction."
    ]
  },
  {
    name: "Cable Crossover",
    muscle: "Chest",
    equipment: "Cable",
    difficulty: "Intermediate",
    location: "Gym",
    instructions: [
      "Place pulleys at high position, hold handles, stand midway, lean forward.",
      "Bring hands together in a wide downward sweep in front of your waist.",
      "Squeeze chest at the bottom, then return slowly to starting position."
    ],
    primaryMuscles: ["Chest"],
    secondaryMuscles: ["Shoulders"],
    animationType: "fly",
    dos: [
      "Maintain a forward step position for lower body balance.",
      "Bring hands together and cross slightly to maximize contraction.",
      "Hold the contraction at the peak for a split second."
    ],
    donts: [
      "Don't use momentum or swing your torso.",
      "Avoid locking out elbows completely.",
      "Don't let the weights slam on the stack during retraction."
    ]
  },

  // --- BACK ---
  {
    name: "Pull-Up",
    muscle: "Back",
    equipment: "Bodyweight",
    difficulty: "Intermediate",
    location: "Home/Gym",
    instructions: [
      "Hang from a bar with palms facing away, wider than shoulder-width.",
      "Pull your shoulder blades down and back.",
      "Drive elbows down to pull chest to the bar.",
      "Lower yourself under control back to a dead hang."
    ],
    primaryMuscles: ["Back"],
    secondaryMuscles: ["Arms", "Shoulders", "Core"],
    animationType: "pullup",
    dos: [
      "Initiate the pull by drawing shoulder blades down (depress scapula).",
      "Drive elbows down toward your hips.",
      "Get your chin completely over the bar."
    ],
    donts: [
      "Don't swing your legs or kick (kipping) to get up.",
      "Avoid letting your shoulders shrug up by your ears at the bottom.",
      "Don't drop down quickly; control the eccentric phase."
    ]
  },
  {
    name: "Barbell Row",
    muscle: "Back",
    equipment: "Barbell",
    difficulty: "Intermediate",
    location: "Gym",
    instructions: [
      "Hold the bar with a grip slightly wider than shoulder-width.",
      "Hinge at hips, keeping back flat and torso near parallel to floor.",
      "Pull the bar to your lower ribcage.",
      "Lower it with control to arm's length."
    ],
    primaryMuscles: ["Back"],
    secondaryMuscles: ["Arms", "Shoulders", "Core"],
    animationType: "row",
    dos: [
      "Keep your back flat and core tightly braced.",
      "Pull the bar towards your belly button/lower ribs.",
      "Squeeze shoulder blades together at the top."
    ],
    donts: [
      "Don't round your lower back (risk of spinal injury).",
      "Avoid standing too upright; keep torso tilted forward.",
      "Don't bounce the hips to swing the weight up."
    ]
  },
  {
    name: "Dumbbell Single-Arm Row",
    muscle: "Back",
    equipment: "Dumbbells",
    difficulty: "Beginner",
    location: "Home/Gym",
    instructions: [
      "Place one knee and hand on a flat bench, other foot flat on the floor.",
      "Hold a dumbbell in your free hand, letting it hang straight down.",
      "Pull the dumbbell up to your hip, keeping elbow tucked.",
      "Lower the weight slowly to the start position."
    ],
    primaryMuscles: ["Back"],
    secondaryMuscles: ["Arms", "Shoulders"],
    animationType: "row",
    dos: [
      "Keep your spine neutral, head looking down at the bench.",
      "Pull the weight toward your hip pocket, not your chest.",
      "Drive your elbow high past your ribs."
    ],
    donts: [
      "Don't rotate your torso excessively at the top of the row.",
      "Avoid rounding your upper back.",
      "Don't let the shoulder drop excessively at the bottom."
    ]
  },
  {
    name: "Lat Pulldown",
    muscle: "Back",
    equipment: "Cable",
    difficulty: "Beginner",
    location: "Gym",
    instructions: [
      "Sit at a pulldown station and grip the bar wider than shoulder-width.",
      "Pull the bar down to your upper chest while leaning slightly back.",
      "Squeeze your shoulder blades, then return the bar slowly."
    ],
    primaryMuscles: ["Back"],
    secondaryMuscles: ["Arms", "Shoulders"],
    animationType: "pulldown",
    dos: [
      "Pull the bar to your upper chest, not behind your neck.",
      "Keep your chest high and lean back slightly (10-15 degrees).",
      "Drive down with your elbows, feeling your lats contract."
    ],
    donts: [
      "Don't pull the bar down to your stomach.",
      "Avoid using body momentum to swing the bar down.",
      "Don't let the weights fly up; resist the weight on the way up."
    ]
  },
  {
    name: "Superman Hold",
    muscle: "Back",
    equipment: "Bodyweight",
    difficulty: "Beginner",
    location: "Home",
    instructions: [
      "Lie face down on the floor, arms extended overhead, legs straight.",
      "Simultaneously lift your arms, chest, and legs off the floor.",
      "Hold the contraction in your lower back for 2-3 seconds.",
      "Slowly lower back down to the start."
    ],
    primaryMuscles: ["Back"],
    secondaryMuscles: ["Glutes", "Shoulders"],
    animationType: "plank",
    dos: [
      "Squeeze your glutes and lower back to elevate legs and chest.",
      "Keep your neck in line with your spine (look down at the floor).",
      "Hold the lift for 2-3 seconds at the top of each rep."
    ],
    donts: [
      "Don't look up high; this hyper-extends the neck.",
      "Avoid lifting limbs too quickly or jerking the spine.",
      "Don't hold your breath; breathe steadily throughout the hold."
    ]
  },

  // --- SHOULDERS ---
  {
    name: "Overhead Press",
    muscle: "Shoulders",
    equipment: "Barbell",
    difficulty: "Intermediate",
    location: "Gym",
    instructions: [
      "Place barbell at collarbone height, grip wider than shoulders.",
      "Brace core, glutes, and thighs.",
      "Press the barbell straight up, moving head back slightly.",
      "Lock out at top, pushing head forward to original alignment."
    ],
    primaryMuscles: ["Shoulders"],
    secondaryMuscles: ["Triceps", "Core"],
    animationType: "shoulderPress",
    dos: [
      "Squeeze glutes and core to create a solid foundation.",
      "Press the bar close to your face; push head forward under the bar at the top.",
      "Keep your forearms vertical under the bar."
    ],
    donts: [
      "Don't lean backward excessively to press (strains lower back).",
      "Avoid using your legs to push the weight (that's a push press).",
      "Don't bounce the bar off your chest."
    ]
  },
  {
    name: "Dumbbell Lateral Raise",
    muscle: "Shoulders",
    equipment: "Dumbbells",
    difficulty: "Beginner",
    location: "Home/Gym",
    instructions: [
      "Hold dumbbells at your sides, palms facing inward.",
      "Slightly bend elbows and raise weights out to the sides.",
      "Stop when arms are parallel to the floor, pinkies tilted up.",
      "Lower weights back down under control."
    ],
    primaryMuscles: ["Shoulders"],
    secondaryMuscles: ["Arms"],
    animationType: "lateralRaise",
    dos: [
      "Lead the movement with your elbows.",
      "Tilt the dumbbells slightly at the top (like pouring pitchers of water).",
      "Keep your shoulders depressed; don't shrug."
    ],
    donts: [
      "Don't swing weights or use hip drive to raise them.",
      "Avoid raising weights higher than shoulder level.",
      "Don't let dumbbells touch at the bottom (keeps tension on delts)."
    ]
  },
  {
    name: "Pike Push-up",
    muscle: "Shoulders",
    equipment: "Bodyweight",
    difficulty: "Intermediate",
    location: "Home",
    instructions: [
      "Start in a push-up position, then walk feet forward to form an inverted 'V'.",
      "Lower your head towards the floor by bending your elbows.",
      "Push through your shoulders to return to the starting 'V' position."
    ],
    primaryMuscles: ["Shoulders"],
    secondaryMuscles: ["Triceps", "Core"],
    animationType: "pushup",
    dos: [
      "Form a solid tripod with hands and head at the bottom of the rep.",
      "Look toward your toes to maintain spinal alignment.",
      "Keep hips high throughout the entire movement."
    ],
    donts: [
      "Don't let your elbows flare out sideways; keep them tucked back.",
      "Avoid landing flat on your head; move with absolute control.",
      "Don't flatten your posture into a regular push-up."
    ]
  },
  {
    name: "Dumbbell Shoulder Press",
    muscle: "Shoulders",
    equipment: "Dumbbells",
    difficulty: "Beginner",
    location: "Home/Gym",
    instructions: [
      "Sit or stand, hold dumbbells at ear level with palms facing forward.",
      "Press dumbbells straight up until arms are fully extended.",
      "Lower the weights slowly back to ear level."
    ],
    primaryMuscles: ["Shoulders"],
    secondaryMuscles: ["Triceps"],
    animationType: "shoulderPress",
    dos: [
      "Keep dumbbells aligned directly above your elbows.",
      "Maintain a vertical posture, bracing core.",
      "Press weights directly overhead in a controlled vertical line."
    ],
    donts: [
      "Don't let weights drift forward or backward.",
      "Avoid slamming dumbbells together at the top.",
      "Don't drop the dumbbells below ear level on the descent (strains rotators)."
    ]
  },
  {
    name: "Face Pulls",
    muscle: "Shoulders",
    equipment: "Cable",
    difficulty: "Beginner",
    location: "Gym",
    instructions: [
      "Attach a rope to a cable station at upper chest height.",
      "Pull the rope towards your face, flaring elbows out.",
      "Pull the handles apart at the end to squeeze rear delts."
    ],
    primaryMuscles: ["Shoulders"],
    secondaryMuscles: ["Back", "Arms"],
    animationType: "facepull",
    dos: [
      "Pull rope towards bridge of nose, squeezing rear delts.",
      "Perform external rotation (knuckles facing back at the end).",
      "Control the weight stack on the return."
    ],
    donts: [
      "Don't pull using just bicep strength; lead with the back of your shoulders.",
      "Avoid shrugging shoulders up to your neck.",
      "Don't lean back excessively to pull the weight."
    ]
  },

  // --- LEGS ---
  {
    name: "Squat",
    muscle: "Legs",
    equipment: "Barbell",
    difficulty: "Advanced",
    location: "Gym",
    instructions: [
      "Rest the bar on your upper back muscles.",
      "Set feet shoulder-width apart, toes slightly out.",
      "Squat down by pushing hips back, keeping chest high.",
      "Drive through heels back to standing position."
    ],
    primaryMuscles: ["Legs"],
    secondaryMuscles: ["Glutes", "Core", "Back"],
    animationType: "squat",
    dos: [
      "Keep your heels glued to the floor.",
      "Make sure knees track in line with your toes.",
      "Brace core and keep chest upright throughout."
    ],
    donts: [
      "Don't let knees cave inward (valgus collapse).",
      "Avoid rounding lower back at the bottom ('butt wink').",
      "Don't shift weight forward onto your toes."
    ]
  },
  {
    name: "Bulgarian Split Squat",
    muscle: "Legs",
    equipment: "Dumbbells",
    difficulty: "Intermediate",
    location: "Home/Gym",
    instructions: [
      "Place one foot flat on a bench behind you, other foot forward.",
      "Lower your hips until your rear knee is close to the floor.",
      "Keep front knee aligned with front foot, chest upright.",
      "Drive through front heel to return to starting position."
    ],
    primaryMuscles: ["Legs"],
    secondaryMuscles: ["Glutes", "Core"],
    animationType: "lunge",
    dos: [
      "Keep front foot far enough forward so front knee doesn't pass toes.",
      "Lean forward slightly at the hips to load the front glute.",
      "Push vertically through the heel of the front foot."
    ],
    donts: [
      "Don't let the front knee collapse inward.",
      "Avoid using too high of a bench (overextends hip flexors).",
      "Don't bounce the rear knee off the floor."
    ]
  },
  {
    name: "Bodyweight Lunge",
    muscle: "Legs",
    equipment: "Bodyweight",
    difficulty: "Beginner",
    location: "Home",
    instructions: [
      "Stand tall, feet hip-width apart.",
      "Step forward with one leg and lower hips until both knees are at 90 degrees.",
      "Push back off front leg to return to standing."
    ],
    primaryMuscles: ["Legs"],
    secondaryMuscles: ["Glutes", "Core"],
    animationType: "lunge",
    dos: [
      "Take a large step to maintain balance and proper angles.",
      "Keep torso upright and core engaged.",
      "Ensure front knee points straight ahead, not sideways."
    ],
    donts: [
      "Don't let the back knee hit the ground hard.",
      "Avoid leaning too far forward or backwards.",
      "Don't step too narrow, which ruins lateral stability."
    ]
  },
  {
    name: "Deadlift",
    muscle: "Legs",
    equipment: "Barbell",
    difficulty: "Advanced",
    location: "Gym",
    instructions: [
      "Stand with mid-foot under the bar.",
      "Bend over and grab the bar with a shoulder-width grip.",
      "Drop your hips, flatten your back, and pull chest up.",
      "Stand up lifting the bar, keeping it close to your shins."
    ],
    primaryMuscles: ["Legs"],
    secondaryMuscles: ["Back", "Glutes", "Core", "Arms"],
    animationType: "deadlift",
    dos: [
      "Keep the bar in contact with your shins/thighs at all times.",
      "Lock out by squeezing glutes, not by bending back.",
      "Engage your lats to keep the bar secure."
    ],
    donts: [
      "Don't round your lower back under load.",
      "Avoid hyper-extending your back at the top.",
      "Don't drop the bar from the top; lower it with hip-hinge control."
    ]
  },
  {
    name: "Goblet Squat",
    muscle: "Legs",
    equipment: "Dumbbells",
    difficulty: "Beginner",
    location: "Home/Gym",
    instructions: [
      "Hold a dumbbell vertically under your chin by the upper bell.",
      "Set feet shoulder-width, lower hips into a deep squat position.",
      "Keep chest upright and push back up to standing."
    ],
    primaryMuscles: ["Legs"],
    secondaryMuscles: ["Glutes", "Core"],
    animationType: "squat",
    dos: [
      "Hold dumbbell tight to chest throughout the squat.",
      "Drive knees outward as you descend.",
      "Use your elbows to gently push knees out at the bottom."
    ],
    donts: [
      "Don't allow your upper back to round forward under the weight.",
      "Avoid lifting your heels.",
      "Don't cut the range of motion short (squat below parallel if flexible)."
    ]
  },

  // --- BICEPS ---
  {
    name: "Bicep Curl",
    muscle: "Arms",
    equipment: "Dumbbells",
    difficulty: "Beginner",
    location: "Home/Gym",
    instructions: [
      "Hold dumbbells at sides with palms facing forward.",
      "Keep elbows close to torso, curl weights up.",
      "Squeeze biceps at peak contraction, then lower slowly."
    ],
    primaryMuscles: ["Arms"],
    secondaryMuscles: ["Core"],
    animationType: "curl",
    dos: [
      "Keep elbows locked at your side and slightly forward.",
      "Rotate wrists upward (supination) as you raise the dumbbells.",
      "Lower the weight completely for full muscle stretch."
    ],
    donts: [
      "Don't swing your upper body to cheat the weight up.",
      "Avoid moving elbows forward (engages anterior deltoid).",
      "Don't let the weights drop rapidly (loses eccentric benefit)."
    ]
  },
  {
    name: "Hammer Curl",
    muscle: "Arms",
    equipment: "Dumbbells",
    difficulty: "Beginner",
    location: "Home/Gym",
    instructions: [
      "Hold dumbbells at sides with palms facing inward (neutral grip).",
      "Curl weights upward while keeping palms facing each other.",
      "Squeeze forearms and biceps, then lower weights slowly."
    ],
    primaryMuscles: ["Arms"],
    secondaryMuscles: [],
    animationType: "curl",
    dos: [
      "Keep palms facing each other (neutral grip).",
      "Keep wrists straight; don't let them bend.",
      "Perform a full range of motion."
    ],
    donts: [
      "Don't swing the weights or arch the spine.",
      "Avoid flared elbows; keep them tight to the ribcage.",
      "Don't use wrists to drag the weights."
    ]
  },
  {
    name: "Chin-Up",
    muscle: "Arms",
    equipment: "Bodyweight",
    difficulty: "Intermediate",
    location: "Home/Gym",
    instructions: [
      "Hang from a bar with an underhand grip (palms facing you).",
      "Pull yourself up until your chin clears the bar.",
      "Lower yourself slowly to full arm extension."
    ],
    primaryMuscles: ["Arms"],
    secondaryMuscles: ["Back", "Core"],
    animationType: "pullup",
    dos: [
      "Use a strict underhand grip (shoulder-width).",
      "Depress shoulders before pulling.",
      "Keep core tight and feet slightly crossed."
    ],
    donts: [
      "Don't leave the arms partially bent at the bottom.",
      "Avoid shrugging shoulders to lift yourself.",
      "Don't kick legs or swing hips to create momentum."
    ]
  },
  {
    name: "Concentration Curl",
    muscle: "Arms",
    equipment: "Dumbbells",
    difficulty: "Beginner",
    location: "Home/Gym",
    instructions: [
      "Sit on a bench, brace elbow against inner thigh, hold weight.",
      "Curl the dumbbell upward towards your face, keeping elbow fixed.",
      "Squeeze bicep, then lower weight under control."
    ],
    primaryMuscles: ["Arms"],
    secondaryMuscles: [],
    animationType: "curl",
    dos: [
      "Brace your elbow firmly against your inner thigh, not on top.",
      "Rotate dumbbell upwards, squeezing the peak of the bicep.",
      "Fully extend the arm at the bottom."
    ],
    donts: [
      "Don't use momentum by leaning your torso backwards.",
      "Avoid lifting the elbow off the leg during the curl.",
      "Don't rush the descent."
    ]
  },

  // --- TRICEPS ---
  {
    name: "Tricep Pushdown",
    muscle: "Arms",
    equipment: "Cable",
    difficulty: "Beginner",
    location: "Gym",
    instructions: [
      "Hold cable attachment at upper chest level, elbows tucked.",
      "Push bar down by extending arms fully, squeezing triceps.",
      "Return slowly back to starting position."
    ],
    primaryMuscles: ["Triceps"],
    secondaryMuscles: [],
    animationType: "pushdown",
    dos: [
      "Pin your elbows to the sides of your torso.",
      "Extend your arms fully, separating rope handles at bottom.",
      "Lean forward slightly at the hips."
    ],
    donts: [
      "Don't let your elbows flare out or drift forward.",
      "Avoid using body weight to press the stack down.",
      "Don't let the hands go above chest level on return."
    ]
  },
  {
    name: "Overhead Dumbbell Extension",
    muscle: "Arms",
    equipment: "Dumbbells",
    difficulty: "Beginner",
    location: "Home/Gym",
    instructions: [
      "Hold a dumbbell with both hands vertically behind your head.",
      "Extend your arms upward to lift the weight overhead.",
      "Lower weight slowly behind your neck, keeping elbows close to ears."
    ],
    primaryMuscles: ["Triceps"],
    secondaryMuscles: ["Core"],
    animationType: "overheadExtension",
    dos: [
      "Keep elbows pointing straight forward (close to ears).",
      "Lower dumbbell until forearms go below parallel.",
      "Engage your abs to avoid arching your lower back."
    ],
    donts: [
      "Don't let elbows flare out sideways.",
      "Avoid lowering the dumbbell too shallow (reduces stretch).",
      "Don't hit your neck or back with the weight."
    ]
  },
  {
    name: "Diamond Push-up",
    muscle: "Arms",
    equipment: "Bodyweight",
    difficulty: "Intermediate",
    location: "Home",
    instructions: [
      "Get in push-up position, hands close together forming a diamond shape.",
      "Lower your chest to your hands, keeping elbows tucked close to ribs.",
      "Push back up to the start, squeezing your triceps."
    ],
    primaryMuscles: ["Triceps"],
    secondaryMuscles: ["Chest", "Shoulders", "Core"],
    animationType: "pushup",
    dos: [
      "Form a clear diamond with thumbs and index fingers.",
      "Keep elbows tucked close to your ribs.",
      "Maintain a straight plank posture throughout."
    ],
    donts: [
      "Don't let elbows flare out (strains shoulders).",
      "Avoid sagging hips or bending at the waist.",
      "Don't bounce off your hands."
    ]
  },
  {
    name: "Bench Dips",
    muscle: "Arms",
    equipment: "Bodyweight",
    difficulty: "Beginner",
    location: "Home/Gym",
    instructions: [
      "Place hands on the edge of a bench/chair, legs extended forward.",
      "Lower hips by bending elbows until upper arms are parallel to floor.",
      "Press down to extend arms fully and repeat."
    ],
    primaryMuscles: ["Triceps"],
    secondaryMuscles: ["Chest", "Shoulders"],
    animationType: "dip",
    dos: [
      "Keep your back close to the bench.",
      "Bend elbows straight back to 90 degrees.",
      "Squeeze triceps at lockout."
    ],
    donts: [
      "Don't drift too far forward from the bench (strains shoulders).",
      "Avoid shrugging shoulders up.",
      "Don't drop hips lower than 90 degrees."
    ]
  },

  // --- CORE ---
  {
    name: "Plank",
    muscle: "Core",
    equipment: "Bodyweight",
    difficulty: "Beginner",
    location: "Home",
    instructions: [
      "Place forearms on floor, shoulders directly above elbows.",
      "Extend legs back, forming straight line head to heels.",
      "Squeeze core, glutes, and hold posture."
    ],
    primaryMuscles: ["Core"],
    secondaryMuscles: ["Glutes", "Shoulders"],
    animationType: "plank",
    dos: [
      "Keep elbows directly underneath shoulders.",
      "Engage glutes, thighs, and abs to maintain alignment.",
      "Look down at the floor to keep neck neutral."
    ],
    donts: [
      "Don't let your hips sag down.",
      "Avoid arching lower back or pushing butt up.",
      "Don't hold your breath."
    ]
  },
  {
    name: "Russian Twists",
    muscle: "Core",
    equipment: "Bodyweight",
    difficulty: "Beginner",
    location: "Home/Gym",
    instructions: [
      "Sit with knees bent, feet off floor, lean torso back slightly.",
      "Twist your torso side to side, tapping floor next to hips.",
      "Optional: Hold a dumbbell or plate for extra weight."
    ],
    primaryMuscles: ["Core"],
    secondaryMuscles: [],
    animationType: "twist",
    dos: [
      "Rotate through your ribcage, not just moving arms.",
      "Keep your lower back flat; don't round it.",
      "Control the rotational speed."
    ],
    donts: [
      "Don't twist just your arms; pivot the shoulders.",
      "Avoid rounding your spine.",
      "Don't swing legs wildly."
    ]
  },
  {
    name: "Hanging Knee Raise",
    muscle: "Core",
    equipment: "Bodyweight",
    difficulty: "Beginner",
    location: "Gym",
    instructions: [
      "Hang from a bar with arms extended.",
      "Raise your knees toward your chest, curling hips up.",
      "Lower knees slowly to return to start position."
    ],
    primaryMuscles: ["Core"],
    secondaryMuscles: ["Arms"],
    animationType: "kneeraise",
    dos: [
      "Tilt/curl your pelvis up at the top to engage lower abs.",
      "Control the descent to avoid swinging.",
      "Keep shoulders active (depressed down)."
    ],
    donts: [
      "Don't swing your body or use leg swing momentum.",
      "Avoid letting shoulders shrug up.",
      "Don't drop legs quickly."
    ]
  },

  // --- CARDIO ---
  {
    name: "Running",
    muscle: "Cardio",
    equipment: "Treadmill",
    difficulty: "Beginner",
    location: "Home/Gym",
    instructions: [
      "Maintain upright posture, chest out.",
      "Land mid-foot and drive knee forward.",
      "Regulate breathing tempo synchronously."
    ],
    primaryMuscles: ["Legs", "Cardio"],
    secondaryMuscles: ["Core"],
    animationType: "cardio",
    dos: [
      "Keep shoulders relaxed and back straight.",
      "Land lightly on your mid-foot.",
      "Drive arms forward and back, not side-to-side."
    ],
    donts: [
      "Don't stomp or land hard on your heels.",
      "Avoid hunching shoulders or looking down.",
      "Don't overstride (landing too far ahead of your body)."
    ]
  },
  {
    name: "Mountain Climbers",
    muscle: "Cardio",
    equipment: "Bodyweight",
    difficulty: "Beginner",
    location: "Home",
    instructions: [
      "Start in a plank position.",
      "Drive knees toward chest alternating left and right rapidly.",
      "Keep hips low and core engaged throughout."
    ],
    primaryMuscles: ["Cardio", "Core"],
    secondaryMuscles: ["Shoulders"],
    animationType: "cardio",
    dos: [
      "Keep hips at a level height; don't bounce them up.",
      "Keep shoulders directly over wrists.",
      "Drive knees straight forward under the chest."
    ],
    donts: [
      "Don't let your hips spike up or sag.",
      "Avoid bouncing off your toes.",
      "Don't round your spine."
    ]
  },
  {
    name: "Burpees",
    muscle: "Cardio",
    equipment: "Bodyweight",
    difficulty: "Intermediate",
    location: "Home",
    instructions: [
      "Stand tall, drop into a squat and place hands on floor.",
      "Jump feet back into a push-up position, do a push-up.",
      "Jump feet forward to hands, stand and jump into air with hands up."
    ],
    primaryMuscles: ["Cardio", "Legs"],
    secondaryMuscles: ["Chest", "Core", "Shoulders"],
    animationType: "cardio",
    dos: [
      "Land softly on your feet during the jumps.",
      "Keep your body straight in the push-up phase.",
      "Use your entire body for explosive vertical jump."
    ],
    donts: [
      "Don't let hips sag during the plank jump-back.",
      "Avoid slamming knees on the floor.",
      "Don't skip the push-up or jump unless modifying."
    ]
  },
  {
    name: "Leg Extension",
    muscle: "Legs",
    equipment: "Machine",
    difficulty: "Beginner",
    location: "Gym",
    instructions: [
      "Sit on the machine, place shins behind the roller pads.",
      "Grip the side handles to keep your hips firmly in the seat.",
      "Extend your legs fully by contracting your quadriceps.",
      "Lower the roller pads back down slowly to the start position."
    ],
    primaryMuscles: ["Legs"],
    secondaryMuscles: [],
    animationType: "legExtension",
    dos: [
      "Keep your back flat against the support pad.",
      "Squeeze your quadriceps at the top of the extension.",
      "Control the eccentric (lowering) phase completely."
    ],
    donts: [
      "Don't swing the weight or use momentum.",
      "Avoid locking your knees aggressively at the top.",
      "Don't let the weights slam at the bottom."
    ]
  },
  {
    name: "Lying Hamstring Curl",
    muscle: "Legs",
    equipment: "Machine",
    difficulty: "Beginner",
    location: "Gym",
    instructions: [
      "Lie face down on the machine, place roller pads behind calves.",
      "Grip the handles and keep your hips pressed into the pad.",
      "Curl the roller pad upward toward your glutes.",
      "Return the pad slowly under control to starting position."
    ],
    primaryMuscles: ["Legs"],
    secondaryMuscles: ["Glutes"],
    animationType: "legCurl",
    dos: [
      "Keep your hips firmly pressed down; don't let them rise.",
      "Contract your hamstrings hard at the peak of the curl.",
      "Keep your ankles flexed during the movement."
    ],
    donts: [
      "Don't lift your torso or hips off the bench.",
      "Avoid letting the weight drop rapidly.",
      "Don't swing the weight with calf force."
    ]
  },
  {
    name: "Leg Press",
    muscle: "Legs",
    equipment: "Machine",
    difficulty: "Beginner",
    location: "Gym",
    instructions: [
      "Sit on the machine, place feet shoulder-width apart on the platform.",
      "Release the safety handles and lower the platform towards your chest.",
      "Push the platform back up using your legs to starting position."
    ],
    primaryMuscles: ["Legs"],
    secondaryMuscles: ["Glutes"],
    animationType: "legPress",
    dos: [
      "Keep your lower back flat and pressed firmly against the pad.",
      "Drive the weight through your heels, not your toes.",
      "Keep knees aligned in the direction of your toes."
    ],
    donts: [
      "Don't lock out your knees at the top (extremely dangerous!).",
      "Avoid letting your tailbone lift off the pad.",
      "Don't bring the platform down too far, which rounds your back."
    ]
  },
  {
    name: "Pec Dec Fly",
    muscle: "Chest",
    equipment: "Machine",
    difficulty: "Beginner",
    location: "Gym",
    instructions: [
      "Sit flat, press your back against pad, hold handles with elbows bent.",
      "Bring the handles/arms together in front of your chest.",
      "Squeeze your chest muscles, then return slowly to starting position."
    ],
    primaryMuscles: ["Chest"],
    secondaryMuscles: ["Shoulders"],
    animationType: "fly",
    dos: [
      "Keep your shoulders pressed back against the pad.",
      "Squeeze your chest hard when handles touch in the center.",
      "Control the reverse motion for a deep chest stretch."
    ],
    donts: [
      "Don't let the weights slam during retraction.",
      "Avoid shrugging shoulders up.",
      "Don't use wrists to push; pull with your elbows."
    ]
  },
  {
    name: "Seated Cable Row",
    muscle: "Back",
    equipment: "Machine",
    difficulty: "Beginner",
    location: "Gym",
    instructions: [
      "Sit on the bench, feet on the footplates, grip handle.",
      "Pull the handle toward your lower abdomen, pulling elbows back.",
      "Squeeze back muscles, then extend arms slowly back to starting position."
    ],
    primaryMuscles: ["Back"],
    secondaryMuscles: ["Arms", "Shoulders"],
    animationType: "row",
    dos: [
      "Keep your back upright and flat; do not slouch.",
      "Drive elbows behind you, keeping them close to your sides.",
      "Squeeze your shoulder blades together at the top."
    ],
    donts: [
      "Don't lean forward and backward excessively to swing the weight.",
      "Avoid rounding your spine under tension.",
      "Don't pull the handle to your collarbone."
    ]
  }
];
