import type { Day } from "@/types";

export const defaultPlan: Day[] = [
  {
    dayNumber: 1,
    name: "Push",
    subtitle: "Chest, Shoulders, Triceps",
    isRest: false,
    exercises: [
      { id: "bench-bb", name: "Barbell Bench Press", sets: 4, reps: "8", notes: "Main lift today", isMainLift: true, restSeconds: 120 },
      { id: "incline-db", name: "Incline Dumbbell Press", sets: 3, reps: "10", notes: "Upper chest", restSeconds: 90 },
      { id: "cable-fly", name: "Cable Chest Fly", sets: 3, reps: "12", notes: "Finisher pump", restSeconds: 60 },
      { id: "shoulder-press-machine", name: "Seated Shoulder Press (Machine)", sets: 3, reps: "10", notes: "Safe overhead pressing", restSeconds: 90 },
      { id: "tricep-pushdown", name: "Cable Tricep Pushdown", sets: 3, reps: "12", notes: "Triceps isolation", restSeconds: 60 },
      { id: "plank", name: "Plank", sets: 3, reps: "30 sec", notes: "Core finisher", isCore: true, restSeconds: 45 },
      { id: "cardio-treadmill-1", name: "Treadmill Incline Walk", sets: 1, reps: "10 min @ 5%", notes: "Post-workout cardio", isCardio: true, restSeconds: 0 }
    ]
  },
  {
    dayNumber: 2,
    name: "Pull",
    subtitle: "Back, Biceps — DEADLIFT DAY",
    isRest: false,
    exercises: [
      { id: "deadlift-bb", name: "Barbell Deadlift", sets: 4, reps: "5", notes: "Heaviest lift of the week", isMainLift: true, restSeconds: 180 },
      { id: "row-bb", name: "Barbell Bent-Over Row", sets: 3, reps: "8", notes: "Back thickness", isMainLift: true, restSeconds: 120 },
      { id: "lat-pulldown", name: "Lat Pulldown", sets: 3, reps: "10", notes: "Pull-up alternative", restSeconds: 90 },
      { id: "bicep-curl-db", name: "Dumbbell Bicep Curl", sets: 3, reps: "10", notes: "Arms", restSeconds: 60 },
      { id: "hammer-curl", name: "Hammer Curl", sets: 2, reps: "10", notes: "Forearm + bicep", restSeconds: 60 },
      { id: "knee-raise", name: "Hanging Knee Raise", sets: 3, reps: "10", notes: "Core", isCore: true, restSeconds: 60 },
      { id: "cardio-bike-1", name: "Stationary Bike", sets: 1, reps: "10 min easy", notes: "Low impact after deadlifts", isCardio: true, restSeconds: 0 }
    ]
  },
  {
    dayNumber: 3,
    name: "Rest",
    subtitle: "Recovery + light walk",
    isRest: true,
    exercises: [
      { id: "rest-walk", name: "Outdoor Walk", sets: 1, reps: "30 min", notes: "Active recovery", restSeconds: 0 },
      { id: "rest-stretch", name: "Stretching", sets: 1, reps: "10 min", notes: "Hips, hamstrings, lower back", restSeconds: 0 }
    ]
  },
  {
    dayNumber: 4,
    name: "Legs",
    subtitle: "Squat day — Quads + Glutes",
    isRest: false,
    exercises: [
      { id: "squat-bb", name: "Barbell Back Squat", sets: 4, reps: "8", notes: "Main lift", isMainLift: true, restSeconds: 150 },
      { id: "leg-press", name: "Leg Press", sets: 3, reps: "12", notes: "Quad volume", restSeconds: 90 },
      { id: "leg-extension", name: "Leg Extension", sets: 3, reps: "12", notes: "Quad isolation", restSeconds: 60 },
      { id: "walking-lunge", name: "Walking Lunges", sets: 2, reps: "10 each leg", notes: "Bodyweight first", restSeconds: 75 },
      { id: "calf-raise-standing", name: "Standing Calf Raise", sets: 3, reps: "15", notes: "Calves", restSeconds: 60 },
      { id: "russian-twist", name: "Russian Twists", sets: 3, reps: "20", notes: "Core obliques", isCore: true, restSeconds: 45 },
      { id: "cardio-treadmill-2", name: "Treadmill Incline Walk", sets: 1, reps: "10 min", notes: "Post-workout cardio", isCardio: true, restSeconds: 0 }
    ]
  },
  {
    dayNumber: 5,
    name: "Upper",
    subtitle: "Chest + Back combo",
    isRest: false,
    exercises: [
      { id: "pullup-machine", name: "Machine Pull-up (Assisted)", sets: 4, reps: "6-8", notes: "Build toward real pull-ups", isMainLift: true, restSeconds: 90 },
      { id: "bench-bb-light", name: "Barbell Bench Press", sets: 3, reps: "8", notes: "Lighter than Day 1", restSeconds: 120 },
      { id: "cable-row", name: "Seated Cable Row", sets: 3, reps: "10", notes: "Back width + posture", restSeconds: 90 },
      { id: "cable-fly-2", name: "Cable Chest Fly", sets: 3, reps: "12", notes: "High-to-low angle", restSeconds: 60 },
      { id: "face-pull", name: "Face Pulls (Cable)", sets: 3, reps: "12", notes: "Rear delts + posture", restSeconds: 60 },
      { id: "dead-bug", name: "Dead Bug", sets: 3, reps: "10 each side", notes: "Core lower back safety", isCore: true, restSeconds: 45 },
      { id: "cardio-bike-2", name: "Stationary Bike", sets: 1, reps: "10 min", notes: "Post-workout cardio", isCardio: true, restSeconds: 0 }
    ]
  },
  {
    dayNumber: 6,
    name: "Legs II",
    subtitle: "Hamstrings + Glutes focus",
    isRest: false,
    exercises: [
      { id: "rdl-bb", name: "Romanian Deadlift (Barbell)", sets: 4, reps: "8", notes: "Hamstring focus, lighter than Day 2", restSeconds: 120 },
      { id: "leg-curl", name: "Leg Curl", sets: 3, reps: "12", notes: "Hamstrings", restSeconds: 60 },
      { id: "bulgarian-split", name: "Bulgarian Split Squat", sets: 3, reps: "8 each leg", notes: "Glutes + balance", restSeconds: 90 },
      { id: "glute-bridge", name: "Glute Bridge / Hip Thrust", sets: 3, reps: "12", notes: "Glute power", restSeconds: 75 },
      { id: "calf-raise-seated", name: "Seated Calf Raise", sets: 3, reps: "15", notes: "Different calf muscle than Day 4", restSeconds: 60 },
      { id: "side-plank", name: "Side Plank", sets: 2, reps: "20 sec each side", notes: "Core obliques", isCore: true, restSeconds: 45 },
      { id: "cardio-treadmill-3", name: "Treadmill Incline Walk", sets: 1, reps: "10 min", notes: "Post-workout cardio", isCardio: true, restSeconds: 0 }
    ]
  },
  {
    dayNumber: 7,
    name: "Rest",
    subtitle: "Full rest day",
    isRest: true,
    exercises: [
      { id: "rest-full", name: "Complete Rest", sets: 1, reps: "—", notes: "Earned recovery", restSeconds: 0 },
      { id: "meal-prep", name: "Meal Prep", sets: 1, reps: "—", notes: "Plan next week", restSeconds: 0 }
    ]
  }
];
