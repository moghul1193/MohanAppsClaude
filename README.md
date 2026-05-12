# MyGym — Personal Gym, Diet & Journal Tracker

A private, offline-first PWA (installable on iPhone) for tracking workouts, meals,
daily journal entries, body weight and a personal library of training tutorials.

- **No accounts. No backend. No analytics.** Everything stays on your device
  (`localStorage` + `IndexedDB` for photos).
- **Installable on iPhone** via Safari — Share → Add to Home Screen. Works
  offline once installed.
- **Built for iPhone 17 Pro** (one-handed, dark-by-default, safe-area aware) but
  responsive on any screen.

## Stack

- Next.js 14 (App Router) + TypeScript
- Tailwind CSS for styling
- React Context for state (no Redux)
- recharts for graphs · lucide-react for icons · date-fns for dates
- Service worker for offline shell · `web manifest` for "Add to Home Screen"

## Quick start

```bash
npm install
npm run gen-icons   # generates apple-touch-icon.png + 192/512 PNG icons
npm run dev         # http://localhost:3000
```

Then on your iPhone:

1. Make sure your computer and iPhone are on the same Wi-Fi.
2. Find your computer's local IP (e.g. `192.168.1.42`).
3. Open `http://192.168.1.42:3000` in **Safari** on the iPhone.
4. Tap the **Share** icon → **Add to Home Screen**. Tap "Add".
5. Open MyGym from the home screen — it now runs full-screen offline.

## Production install (recommended)

For a real "always-installed" experience that survives your laptop being off,
deploy to a free host:

```bash
npm run build
```

Easiest options:

- **Vercel** — `npx vercel` (free tier, deploys instantly).
- **Netlify** / **Cloudflare Pages** — drag-and-drop or connect repo.
- **Self-host** — `npm start` behind any reverse proxy with HTTPS (PWAs require
  HTTPS for service workers, except on `localhost`).

After deploy, open the deployed URL on your iPhone in Safari and add to home
screen. The service worker caches the app shell, so it'll work even with no
signal at the gym.

## Backup & restore

Open **More → Settings → Export all data (JSON)** to download a single backup
file (includes every workout, meal, journal entry, library item, and progress
photo as base64). Save to iCloud / Files / Drive.

To restore on a new phone: open the same URL, install to home screen, then
**Settings → Import from JSON** and pick the backup. It overwrites everything
locally.

> Tip: do this weekly. PWA storage can be cleared by Safari if you don't open
> the app for ~7 weeks (iOS storage policy).

## Project layout

```
src/
  app/                  # Next.js App Router pages
    page.tsx            # Home dashboard
    plan/               # Weekly plan + workout player
    diet/               # Diet log + food database
    log/                # Daily journal + history (heatmap)
    more/               # Library, progress, history, settings
  components/           # Shared UI (BottomNav, RestTimer, FoodPicker, …)
  context/AppContext.tsx# Single React Context with all app state
  data/                 # Pre-loaded plan, Indian food list, library seed
  storage/storage.ts    # localStorage + IndexedDB photo wrapper
  utils/                # date, PR, streak, macro helpers
  types/index.ts        # All TypeScript interfaces
public/
  manifest.json         # PWA manifest
  sw.js                 # Service worker (offline shell)
  icon.svg              # Master icon
scripts/
  gen-icons.mjs         # Generates PNG icons (no native deps)
```

## Features

### Workouts
- 5-day split pre-loaded (Push / Pull / Rest / Legs / Upper / Legs II / Rest)
- Workout player: per-set weight + reps with ± steppers (2.5kg increments),
  rest timer with vibration, "last time" reminder, PR detection (toast on new
  PR), screen-wake-lock during sessions.
- Tutorial button on every exercise opens linked library video/article.
- Form-cue modal pops up automatically for big lifts (Bench, Squat, Deadlift,
  Row, RDL).

### Diet
- Daily log with editable meal slots (default: Breakfast / Lunch / Snack / Dinner).
- 20 pre-seeded Indian foods (chapati, dal, paneer, idli, sambar, dosa, …) —
  add your own from the diet picker or the food database screen.
- Macro progress bars vs targets (calories, protein, carbs, fat).
- Water tracker (250 ml per glass, target 3 L).
- "Copy yesterday's meals" for one-tap re-log.

### Daily Log
- Mood + Energy 1–5 pickers, sleep, body weight, free-text notes.
- Progress photos saved locally in IndexedDB (never uploaded).
- Calendar heatmap (last 12 weeks) on the History screen.

### Library
- Save YouTube / Instagram / article links with personal notes and a type tag.
- Link a resource to one or more exercises in the plan — the workout player
  shows them under "Watch tutorial".
- YouTube videos play embedded; other links open in a new tab.

### Progress
- Body weight chart over time
- Weekly volume bar chart
- PR list for the 5 main lifts
- Protein-target adherence (last 30 days) and 7-day sleep average

## Personal defaults baked in

- Profile: 34 yrs, 170 cm, 79.5 kg start
- Targets: 1800 kcal, 120 g protein, 200 g carbs, 60 g fat, 3 L water
- Edit anything in **Settings**.

## Permissions used

| API | Why |
|---|---|
| Wake Lock API | Keep screen awake during a workout |
| Vibration API | Buzz when rest timer ends |
| File / Camera input | Add a progress photo from camera roll |
| IndexedDB | Store progress photos as Blobs |
| localStorage | Store workouts, diet, library, settings |

No data leaves your device.
