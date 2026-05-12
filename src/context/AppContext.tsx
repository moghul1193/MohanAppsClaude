"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode
} from "react";
import type {
  AppData,
  DailyLog,
  DietLog,
  FoodItem,
  LibraryItem,
  Meal,
  MealItem,
  Profile,
  Session,
  Settings,
  Targets,
  Day
} from "@/types";
import { defaultPlan } from "@/data/defaultPlan";
import { seedFoods } from "@/data/seedFoods";
import { seedLibrary } from "@/data/seedLibrary";
import { loadAll, saveAll } from "@/storage/storage";
import { todayISO } from "@/utils/dateHelpers";

const defaultProfile: Profile = {
  name: "Mohan",
  age: 34,
  heightCm: 170,
  startingWeightKg: 79.5
};

const defaultTargets: Targets = {
  calories: 1800,
  protein: 120,
  carbs: 200,
  fat: 60,
  waterMl: 3000,
  workoutReminder: "07:00"
};

const defaultSettings: Settings = {
  theme: "dark",
  mealSlots: ["Breakfast", "Lunch", "Snack", "Dinner"],
  reminderEnabled: false,
  installDateISO: new Date().toISOString()
};

function buildInitial(): AppData {
  return {
    profile: defaultProfile,
    targets: defaultTargets,
    settings: defaultSettings,
    plan: defaultPlan,
    sessions: [],
    dailyLogs: {},
    dietLogs: {},
    foods: seedFoods,
    library: seedLibrary,
    weightLog: []
  };
}

function emptyDietLog(date: string, slots: string[]): DietLog {
  return {
    date,
    waterMl: 0,
    meals: slots.map((slot) => ({ slot, items: [] }))
  };
}

interface AppContextValue {
  data: AppData;
  ready: boolean;
  // workout
  saveSession: (session: Session) => void;
  deleteSession: (id: string) => void;
  setCurrentSession: (session: Session | undefined) => void;
  // diet
  ensureDietLog: (date: string) => DietLog;
  addMealItem: (date: string, slot: string, item: MealItem) => void;
  removeMealItem: (date: string, slot: string, index: number) => void;
  setWaterMl: (date: string, ml: number) => void;
  copyYesterdayMeals: (date: string) => void;
  // foods
  upsertFood: (food: FoodItem) => void;
  deleteFood: (id: string) => void;
  toggleFavoriteFood: (id: string) => void;
  // library
  upsertLibraryItem: (item: LibraryItem) => void;
  deleteLibraryItem: (id: string) => void;
  toggleFavoriteLibrary: (id: string) => void;
  // daily log
  upsertDailyLog: (log: DailyLog) => void;
  // weight
  logWeight: (kg: number, date?: string) => void;
  // settings
  updateProfile: (patch: Partial<Profile>) => void;
  updateTargets: (patch: Partial<Targets>) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  setPlan: (plan: Day[]) => void;
  // bulk
  importAll: (data: AppData) => void;
  resetAll: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(() => buildInitial());
  const [ready, setReady] = useState(false);
  const persistTimer = useRef<number | null>(null);

  // Hydrate from storage
  useEffect(() => {
    const loaded = loadAll();
    if (loaded) {
      // shallow merge to keep defaults if older versions are missing fields
      setData((curr) => ({
        ...curr,
        ...loaded,
        settings: { ...curr.settings, ...loaded.settings },
        targets: { ...curr.targets, ...loaded.targets },
        profile: { ...curr.profile, ...loaded.profile },
        plan: loaded.plan?.length ? loaded.plan : curr.plan,
        foods: loaded.foods?.length ? loaded.foods : curr.foods,
        library: loaded.library ?? curr.library,
        dailyLogs: loaded.dailyLogs ?? {},
        dietLogs: loaded.dietLogs ?? {},
        sessions: loaded.sessions ?? [],
        weightLog: loaded.weightLog ?? []
      }));
    }
    setReady(true);
  }, []);

  // Persist (debounced)
  useEffect(() => {
    if (!ready) return;
    if (persistTimer.current) window.clearTimeout(persistTimer.current);
    persistTimer.current = window.setTimeout(() => {
      saveAll(data);
    }, 300);
    return () => {
      if (persistTimer.current) window.clearTimeout(persistTimer.current);
    };
  }, [data, ready]);

  // Theme application
  useEffect(() => {
    if (!ready) return;
    const root = document.documentElement;
    if (data.settings.theme === "light") root.classList.add("light");
    else root.classList.remove("light");
  }, [data.settings.theme, ready]);

  // ---------- Mutators ----------
  const saveSession = useCallback((session: Session) => {
    setData((d) => {
      const sessions = [...d.sessions.filter((s) => s.id !== session.id), session].sort(
        (a, b) => b.date.localeCompare(a.date)
      );
      const dateKey = session.date.slice(0, 10);
      const existingDaily = d.dailyLogs[dateKey] ?? { date: dateKey };
      const dailyLogs = {
        ...d.dailyLogs,
        [dateKey]: { ...existingDaily, workoutSessionId: session.id }
      };
      return { ...d, sessions, dailyLogs, currentSession: undefined };
    });
  }, []);

  const setCurrentSession = useCallback((session: Session | undefined) => {
    setData((d) => ({ ...d, currentSession: session }));
  }, []);

  const deleteSession = useCallback((id: string) => {
    setData((d) => ({ ...d, sessions: d.sessions.filter((s) => s.id !== id) }));
  }, []);

  const ensureDietLog = useCallback(
    (date: string) => {
      let log = data.dietLogs[date];
      if (!log) {
        log = emptyDietLog(date, data.settings.mealSlots);
        setData((d) => ({ ...d, dietLogs: { ...d.dietLogs, [date]: log! } }));
      }
      return log;
    },
    [data.dietLogs, data.settings.mealSlots]
  );

  const addMealItem = useCallback((date: string, slot: string, item: MealItem) => {
    setData((d) => {
      const log =
        d.dietLogs[date] ?? emptyDietLog(date, d.settings.mealSlots);
      const meals: Meal[] = log.meals.map((m) =>
        m.slot === slot ? { ...m, items: [...m.items, item] } : m
      );
      // ensure slot exists
      if (!meals.find((m) => m.slot === slot)) {
        meals.push({ slot, items: [item] });
      }
      return {
        ...d,
        dietLogs: { ...d.dietLogs, [date]: { ...log, meals } }
      };
    });
  }, []);

  const removeMealItem = useCallback((date: string, slot: string, index: number) => {
    setData((d) => {
      const log = d.dietLogs[date];
      if (!log) return d;
      const meals = log.meals.map((m) =>
        m.slot === slot ? { ...m, items: m.items.filter((_, i) => i !== index) } : m
      );
      return { ...d, dietLogs: { ...d.dietLogs, [date]: { ...log, meals } } };
    });
  }, []);

  const setWaterMl = useCallback((date: string, ml: number) => {
    setData((d) => {
      const log = d.dietLogs[date] ?? emptyDietLog(date, d.settings.mealSlots);
      return {
        ...d,
        dietLogs: { ...d.dietLogs, [date]: { ...log, waterMl: Math.max(0, ml) } }
      };
    });
  }, []);

  const copyYesterdayMeals = useCallback((date: string) => {
    setData((d) => {
      const yKey = (() => {
        const dt = new Date(date + "T00:00:00");
        dt.setDate(dt.getDate() - 1);
        return dt.toISOString().slice(0, 10);
      })();
      const yLog = d.dietLogs[yKey];
      if (!yLog) return d;
      const log = d.dietLogs[date] ?? emptyDietLog(date, d.settings.mealSlots);
      const merged: Meal[] = log.meals.map((m) => {
        const yMeal = yLog.meals.find((ym) => ym.slot === m.slot);
        return yMeal ? { ...m, items: [...m.items, ...yMeal.items] } : m;
      });
      return { ...d, dietLogs: { ...d.dietLogs, [date]: { ...log, meals: merged } } };
    });
  }, []);

  const upsertFood = useCallback((food: FoodItem) => {
    setData((d) => {
      const exists = d.foods.find((f) => f.id === food.id);
      const foods = exists
        ? d.foods.map((f) => (f.id === food.id ? food : f))
        : [...d.foods, food];
      return { ...d, foods };
    });
  }, []);

  const deleteFood = useCallback((id: string) => {
    setData((d) => ({ ...d, foods: d.foods.filter((f) => f.id !== id) }));
  }, []);

  const toggleFavoriteFood = useCallback((id: string) => {
    setData((d) => ({
      ...d,
      foods: d.foods.map((f) => (f.id === id ? { ...f, isFavorite: !f.isFavorite } : f))
    }));
  }, []);

  const upsertLibraryItem = useCallback((item: LibraryItem) => {
    setData((d) => {
      const exists = d.library.find((l) => l.id === item.id);
      const library = exists
        ? d.library.map((l) => (l.id === item.id ? item : l))
        : [...d.library, item];
      return { ...d, library };
    });
  }, []);

  const deleteLibraryItem = useCallback((id: string) => {
    setData((d) => ({ ...d, library: d.library.filter((l) => l.id !== id) }));
  }, []);

  const toggleFavoriteLibrary = useCallback((id: string) => {
    setData((d) => ({
      ...d,
      library: d.library.map((l) => (l.id === id ? { ...l, isFavorite: !l.isFavorite } : l))
    }));
  }, []);

  const upsertDailyLog = useCallback((log: DailyLog) => {
    setData((d) => {
      const dailyLogs = { ...d.dailyLogs, [log.date]: log };
      // also reflect weight in weight log
      let weightLog = d.weightLog;
      if (typeof log.bodyWeightKg === "number") {
        weightLog = [
          ...d.weightLog.filter((w) => w.date !== log.date),
          { date: log.date, kg: log.bodyWeightKg }
        ].sort((a, b) => a.date.localeCompare(b.date));
      }
      return { ...d, dailyLogs, weightLog };
    });
  }, []);

  const logWeight = useCallback((kg: number, date?: string) => {
    const dateKey = date ?? todayISO();
    setData((d) => {
      const weightLog = [
        ...d.weightLog.filter((w) => w.date !== dateKey),
        { date: dateKey, kg }
      ].sort((a, b) => a.date.localeCompare(b.date));
      const existing = d.dailyLogs[dateKey] ?? { date: dateKey };
      return {
        ...d,
        weightLog,
        dailyLogs: { ...d.dailyLogs, [dateKey]: { ...existing, bodyWeightKg: kg } }
      };
    });
  }, []);

  const updateProfile = useCallback((patch: Partial<Profile>) => {
    setData((d) => ({ ...d, profile: { ...d.profile, ...patch } }));
  }, []);

  const updateTargets = useCallback((patch: Partial<Targets>) => {
    setData((d) => ({ ...d, targets: { ...d.targets, ...patch } }));
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setData((d) => ({ ...d, settings: { ...d.settings, ...patch } }));
  }, []);

  const setPlan = useCallback((plan: Day[]) => {
    setData((d) => ({ ...d, plan }));
  }, []);

  const importAll = useCallback((incoming: AppData) => {
    setData(incoming);
  }, []);

  const resetAll = useCallback(() => {
    setData(buildInitial());
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      data,
      ready,
      saveSession,
      deleteSession,
      setCurrentSession,
      ensureDietLog,
      addMealItem,
      removeMealItem,
      setWaterMl,
      copyYesterdayMeals,
      upsertFood,
      deleteFood,
      toggleFavoriteFood,
      upsertLibraryItem,
      deleteLibraryItem,
      toggleFavoriteLibrary,
      upsertDailyLog,
      logWeight,
      updateProfile,
      updateTargets,
      updateSettings,
      setPlan,
      importAll,
      resetAll
    }),
    [
      data,
      ready,
      saveSession,
      deleteSession,
      setCurrentSession,
      ensureDietLog,
      addMealItem,
      removeMealItem,
      setWaterMl,
      copyYesterdayMeals,
      upsertFood,
      deleteFood,
      toggleFavoriteFood,
      upsertLibraryItem,
      deleteLibraryItem,
      toggleFavoriteLibrary,
      upsertDailyLog,
      logWeight,
      updateProfile,
      updateTargets,
      updateSettings,
      setPlan,
      importAll,
      resetAll
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
