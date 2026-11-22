# Movix: Adaptive, Human-Centric Movie Tracker

Phase 3 (HCI 2011, Team 10). React + Vite. Mobile-first, coded from the Phase 2 Figma prototype with the Phase 2 accessibility and heuristic fixes applied.

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
```

## Adaptive UX features (all coded in `src/adaptive/`)

| Feature | Where |
|---|---|
| Error sensing (sliding 60 s window) | `AdaptiveProvider.jsx` -> `recordError` |
| Hesitation / dwell-time sensing | `useDwell.js`, `reportDwell` |
| Rage-tap (DOM click listener) | `AdaptiveProvider.jsx` |
| Contextual simplification (Hick's Law) | `screens.jsx` reads `simplified` |
| Real-time friction log | `logEvent` -> localStorage (+ Firestore) |
| Auto high-contrast | `data-contrast="high"` token set in `styles.css` |

## How to see it work (for the marker)

Open **Profile -> Adaptive UX Lab**. It shows live counters, lets you shorten the hesitation threshold (e.g. 3 s), simulate errors, and shows the friction log. Or try it naturally:

1. **Error sensing:** Explore -> choose *Comedy* (no results). Open any unrated title -> Rate and Review -> tap *Save Rating* with no stars. The screen simplifies after the 2nd error and high contrast turns on after the 3rd.
2. **Hesitation:** Stay idle on a task screen for 10 s. The friction log records `dwell_exceeded` and the screen simplifies. A second hesitation turns on high contrast.
3. **Recovery:** Choose a star rating and save. The simplification clears and the log records `task_complete`.
4. **Retry:** In the Lab turn on *Simulate save failure*, then save a rating.

Every adaptation has an undo ("Show everything", "Turn off").

## Deploy (live URL)

**Vercel (easiest):** push the project to GitHub -> vercel.com -> *Add New Project* -> import the repo -> Framework preset *Vite* -> Deploy. Copy the `https://...vercel.app` URL into your report.

**Netlify:** *Add new site -> Import from Git*, build command `npm run build`, publish directory `dist`.

## Bonus: Firebase (store interaction logs)

1. Firebase console -> create a project -> add a **Web app** -> copy the config.
2. Build Firestore: *Build -> Firestore Database -> Create database*.
3. Copy `.env.example` to `.env` and fill in the four `VITE_FIREBASE_*` values. On Vercel/Netlify add the same variables in *Project settings -> Environment variables*, then redeploy.
4. Firestore rules for a coursework demo. Anyone can add a log event and read the log, so never store personal data in it:
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{db}/documents {
       match /frictionLogs/{doc} {
         allow create: if request.resource.data.keys().hasOnly(
           ['id','ts','type','source','detail','screen','sessionId','createdAt']);
         allow read: if true;   // demo only: lets the Lab's "Load from cloud" work
       }
     }
   }
   ```
5. Use the app, then Profile -> Adaptive UX Lab -> *Load from cloud*. Screenshot the Firestore console for your report.

The log contains no names or emails, only event type, screen and timestamp.

## Project structure

```
src/
  adaptive/AdaptiveProvider.jsx   sensing + decisions + adaptations + logging
  adaptive/useDwell.js            hesitation hook
  lib/logger.js                   localStorage + optional Firestore
  screens.jsx                     Home, Explore, Details, Reviews, Rate, Watchlist, History, Profile, Lab
  ui.jsx  store.jsx  data.js  styles.css  App.jsx  main.jsx
docs/
  HCI_Accessibility_Mapping.md    Section 3 table for the report
  Prompt_Engineering_Log.md       Section 4 log template
```

Sample data is static (8 titles); recommendations are computed from the user's own ratings.
