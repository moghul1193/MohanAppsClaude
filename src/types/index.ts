export interface Exercise {
  id: string;
  name: string;
  sets: number;
  reps: string;
  notes: string;
  isMainLift?: boolean;
  isCardio?: boolean;
  isCore?: boolean;
  restSeconds: number;
}

export interface Day {
  dayNumber: number;
  name: string;
  subtitle: string;
  isRest: boolean;
  exercises: Exercise[];
}

export interface SessionSet {
  weight: number;
  reps: number;
  completed: boolean;
}

export interface SessionExercise {
  exerciseId: string;
  name: string;
  sets: SessionSet[];
}

export interface Session {
  id: string;
  dayNumber: number;
  date: string; // ISO datetime
  durationMinutes: number;
  exercises: SessionExercise[];
}

export type Mood = 1 | 2 | 3 | 4 | 5;

export interface DailyLog {
  date: string; // YYYY-MM-DD
  mood?: Mood;
  energy?: Mood;
  sleepHours?: number;
  bodyWeightKg?: number;
  notes?: string;
  photoIds?: string[]; // ids stored in IndexedDB
  workoutSessionId?: string;
}

export interface MealItem {
  foodId: string;
  foodName: string;
  quantity: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface Meal {
  slot: string;
  items: MealItem[];
}

export interface DietLog {
  date: string; // YYYY-MM-DD
  meals: Meal[];
  waterMl: number;
}

export interface FoodItem {
  id: string;
  name: string;
  defaultQuantity: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  isFavorite?: boolean;
}

export type LibraryType = "Video" | "Article" | "Form Tutorial" | "Stretch" | "Other";

export interface LibraryItem {
  id: string;
  title: string;
  url: string;
  type: LibraryType;
  exerciseIds: string[];
  notes?: string;
  thumbnailUri?: string;
  isFavorite?: boolean;
  dateAdded: string; // ISO
}

export interface Profile {
  name: string;
  age: number;
  heightCm: number;
  startingWeightKg: number;
}

export interface Targets {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  waterMl: number;
  workoutReminder?: string; // HH:mm
}

export interface Settings {
  theme: "dark" | "light";
  mealSlots: string[];
  reminderEnabled: boolean;
  installDateISO: string;
}

export interface AppData {
  profile: Profile;
  targets: Targets;
  settings: Settings;
  plan: Day[];
  sessions: Session[];
  dailyLogs: Record<string, DailyLog>; // keyed by date
  dietLogs: Record<string, DietLog>;
  foods: FoodItem[];
  library: LibraryItem[];
  weightLog: { date: string; kg: number }[];
  currentSession?: Session;
}
