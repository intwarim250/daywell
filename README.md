# Daywell — Healthy-Life Tracker

Daywell is a full-stack healthy-life tracker built with **React**, **Vite**, **Tailwind CSS**, **Express**, **Firebase (Auth & Firestore)**, and **Gemini** (server-side nutrition & coaching endpoints).

## Included Features

### Everyday Tracking
- **Today Dashboard**: Log water intake (`ml` / `oz`), sleep hours & quality, active minutes, steps, mood, energy level, daily notes, activity logs, and daily habit check-offs with live progress rings.
- **Habits**: Create, edit, archive, restore, and delete habits across Hydration, Movement, Nutrition, Sleep, and Mindfulness—plus streak tracking and starter templates.
- **Workouts**: Track workouts with focus tags (Strength, Cardio, Mobility, Posture, Mixed), duration, notes, and dynamic exercise rows (sets, reps, weight), plus starter templates and 7-day summaries.
- **Nutrition**: Log meals and macros (calories, protein, carbs, fat) with quick-add templates and daily goal progress.
- **Body & Vitals**: Track weight (`kg` / `lb`), resting heart rate, blood pressure, interactive BMI calculator with WHO range bar, and a practical Height & Weight Improvement Guide with one-click goal & posture habit actions.
- **Timers**: Guided breathing pacer (Box, Calm, Steady) with optional mindfulness session logging, plus a persistent intermittent fasting timer.
- **Trends**: Interactive 7-day charts (14/30-day windows and Weekly Insights in Daywell Plus) with clickable daily history rows.
- **Goals & Reminders**: Customize all daily targets and units, configure **Hydration & Bedtime reminders** (quiet in-app banner + optional browser notifications), export CSV/JSON/printable reports, or clear records.

### Daywell Plus (Preview Tier)
> **Important:** Daywell Plus currently runs as a preview membership toggle with **no live payment processor**. Do not charge users until you verify `planTier` server-side with a payment provider (e.g., Stripe).

- **AI Coach Q&A & Weekly AI Brief** (`/api/ai/coach-chat`, `/api/ai/weekly-brief`)
- **AI Meal Text Estimator** (`/api/ai/estimate-meal`)
- **AI Food Photo Scanner** (`/api/ai/scan-meal`) — client-side resized JPEG/PNG/WebP analysis
- **14 & 30-day Trends**, **Weekly Insights**, **full vitals charts**, **up to 50 habits**, **JSON backup**, and **printable reports**

## Tech Stack
- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Recharts, Lucide Icons
- **Backend**: Express (`server.ts`) serving Vite middleware in dev and `dist/` in production
- **Database & Auth**: Firebase Authentication (Google Sign-In) & Cloud Firestore Enterprise
- **AI Routes**: `@google/genai` server-side proxy endpoints in `server.ts`

## Project Files
- `server.ts` — Express server + `/api/health` and `/api/ai/*` endpoints
- `src/App.tsx` — App shell, sidebar/mobile nav, reminder loop, and workspace state
- `src/components/` — Views (`TodayView`, `HabitsView`, `WorkoutsView`, `NutritionView`, `VitalsView`, `TimersView`, `TrendsView`, `CoachView`, `GoalsView`, `PremiumView`, `WelcomeScreen`)
- `src/services/wellnessService.ts` — Firestore CRUD, sample seeding, CSV/JSON export, and clear-all helpers
- `src/lib/` — Firebase init, validation limits, date/unit/BMI math, and reminder helpers
- `firebase-blueprint.json` — Data model blueprint synced with validation rules
- `firestore.rules` — Hardened per-owner Firestore security rules
- `security_spec.md` & `firestore.rules.test.ts` — Security specification and test cases

## Environment Variables
Set these in your host environment (never commit real secrets):
- `GEMINI_API_KEY` — Required for Daywell Plus AI endpoints (`/api/ai/*`)
- `APP_URL` — Public URL where the app is hosted
- `PORT` — Optional server port (defaults to `3000`)

Firebase client configuration is loaded from `firebase-applet-config.json`.

## Scripts
```bash
npm install
npm run dev     # Starts Express + Vite on port 3000 (tsx server.ts)
npm run lint    # Runs TypeScript check (tsc --noEmit)
npm run build   # Builds frontend bundle into dist/
npm start       # Runs production server (node server.ts)
```

## Security & Launch Checklist
1. **Review & test `firestore.rules`** before sharing broadly. Run `npx eslint firestore.rules` whenever rules change.
2. **Verify `planTier` server-side** by replacing the preview membership toggle with a real webhook-verified billing system (e.g., Stripe) before charging users.
3. **Test end to end**: Sign in with Google, log daily metrics, add a workout template, test meal photo scanning, check reminder banners, and verify CSV/JSON exports.
4. **Medical disclaimer**: Daywell is a wellness tracking tool, not a medical device. BMI guidance and AI Coach replies are informational only.
