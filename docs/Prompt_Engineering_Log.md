# Section 4. Prompt Engineering Log (Movix, Team 10)

**Tool:** Claude (AI coding assistant). **Stack:** React 18 + Vite, plain CSS, optional Firebase Firestore.

> **Before you submit:** the entries below are drafted from the way this build was actually developed (the decisions, bugs and fixes are real). Replace the "Prompt" text with the exact wording you sent in your own chat, add dates, and delete any entry you did not do yourself. The rubric rewards evidence that *you* iterated, so keep your own phrasing and your own screenshots.

---

## Entry 1. Turning the Figma prototype and Phase 1/2 evidence into a build plan

**Goal:** Map Phase 2 screens and the Phase 3 brief to concrete code.
**Prompt:** "Here are my Phase 1 and Phase 2 reports and the Phase 3 brief. List which Figma screens I must build, which adaptive features the brief requires (error sensing, dwell time, contextual simplification, friction log, auto high contrast), and which Phase 2 audit fixes (A1 to A5) and heuristic fixes (F1 to F3) must be in the code."
**Result:** A plan of 8 screens, 4 mandatory adaptive features, and a list of Phase 2 fixes to carry over.
**What I checked / changed:** Confirmed the plan against the rubric rows (Technical, Adaptive UX, Mapping, Deliverables).

## Entry 2. Error and hesitation sensing engine (core hook)

**Goal:** One place that senses, decides, adapts and logs.
**Prompt:** "Write a React context provider that (1) counts input errors in a sliding 60-second window, (2) simplifies the UI at 2 errors and turns on high contrast at 3, (3) writes every event to a friction log with type, source, detail, screen and timestamp, and (4) lets the user undo every adaptation. Thresholds must be configurable."
**Result:** `AdaptiveProvider.jsx` with `recordError`, `reportDwell`, `completeTask`, `revertSimplify`, `setContrast`.
**Challenge:** Event listeners (the rage-tap listener, idle timers) were reading stale state.
**Follow-up prompt:** "My document click listener sees old values of `simplified` and the settings. Fix it without re-registering the listener on every render."
**Fix:** Mirrored state in `useRef` values (`settingsRef`, `simplifiedRef`, `contrastRef`) and made all callbacks stable with `useCallback`.

## Entry 3. Dwell-time (hesitation) hook

**Goal:** Detect "no progress" on a task, not just time on screen.
**Prompt:** "Write a `useDwell(taskId)` hook. Start an idle timer when a task screen mounts, restart it on pointerdown, keydown, input and scroll, and report once to the engine when idle time passes the threshold. Clean up all listeners on unmount."
**Result:** `useDwell.js`.
**Challenge:** First version reported repeatedly every interval while the user was away, flooding the log.
**Fix:** Report once per idle period; the timer re-arms only after the next interaction.

## Entry 4. Rage-tap detection

**Goal:** Detect frustration with non-interactive areas (the "looks tappable but does nothing" problem from Phase 2 finding F13).
**Prompt:** "Add a document click listener that records an error when the user taps three times within 1.2 seconds on something that is not a button, link, input, label or role=button/radio/switch."
**Result:** `rage_tap` errors in the friction log.
**Challenge:** Taps on real buttons were being counted.
**Fix:** Ignore any click whose target is inside an interactive element and reset the counter when one is clicked.

## Entry 5. Contextual adaptation of the screens

**Goal:** Apply Hick's Law only when the user needs it.
**Prompt:** "When `simplified` is true: on Home hide the Recommended row and reduce genre chips to All, Thriller, Family; on Title Details show only the primary Add to Watchlist button plus a 'More options' button; on Rate hide the optional review box and make the stars larger. Highlight the primary action with a pulsing outline that is static under prefers-reduced-motion."
**Result:** Conditional rendering in `screens.jsx` and the `.highlight` style.
**Challenge:** Remounting a component on every render dropped input focus (the Lab sliders lost focus while dragging).
**Fix:** Moved the `Slider` component out of `Lab` so React keeps the same component identity.

## Entry 6. Auto high-contrast mode

**Goal:** One switch that changes the whole interface.
**Prompt:** "Implement high contrast with a single `data-contrast='high'` attribute on the html element that redefines all CSS variables (black background, white text and borders, yellow primary with black text, 2 px borders, 16 px text). Verify every pair with the WCAG contrast formula."
**Result:** Token overrides in `styles.css`; ratios computed in code (21:1 white on black, 15.2:1 black on yellow).
**Challenge:** After the user turned high contrast off, a later error switched it back on, which fights the user.
**Fix:** `autoContrastBlockedRef`: a manual "off" blocks automatic re-enabling for the rest of the session.

## Entry 7. Accessibility pass (ARIA, focus, targets)

**Prompt:** "Review every screen against WCAG 2.1 AA. Add accessible names to icon-only buttons, make the star rating a radiogroup, add a skip link, move focus to the main region on navigation, keep 44 px targets, use 14 px captions, and make notices and toasts live regions."
**Result:** Labels, roles and focus management implemented in `ui.jsx` and `App.jsx`.
**Challenge:** Moving focus to `<main>` on navigation stole focus from the search field when the user tapped the Home search box.
**Fix:** Skip the focus move when an input or textarea already has focus.

## Entry 8. Testing the adaptive behaviour

**Prompt:** "Write a headless-browser test that triggers each sensor (no-results search, Save with no stars, idle time, three quick taps) and asserts that the notice appears, the friction log gets the right event, high contrast turns on, and finishing the task clears the simplification."
**Result:** 27 checks, all passing. They also caught that a seeded title already had a rating, so the Rate screen pre-fills it (intended behaviour, test corrected).
**Lesson:** Playwright treats `aria-disabled` buttons as not clickable, but real users can tap them, which is exactly the case the "Save with no stars" error path needs.

## Entry 9. (Bonus) Firebase: store and retrieve user data and interaction logs

**Goal:** A real database round trip, not only a write-only log.
**Prompt:** "Integrate Firebase into my React app. Use anonymous authentication so there is no sign-up. Store each user's ratings, watchlist and watched list in Firestore and load them when the app starts. Store every friction-log event too and let me read them back and show counts by source. It must stay off unless environment variables are set, and the app must still work if Firebase fails."
**Result:** `lib/logger.js` (auth, `loadState`, `saveState`, `pushCloud`, `fetchCloud`, `fetchInsights`), sync effects in `store.jsx`, and a Cloud panel in the Lab.
**Challenge 1:** Signing in again on every page load would create a new anonymous user each time, so saved data would never come back.
**Follow-up prompt:** "My uid changes on every reload. Restore the previous anonymous session before deciding whether to sign in."
**Fix:** `await auth.authStateReady()` before checking `auth.currentUser`; only call `signInAnonymously` if there is no user.
**Challenge 2:** The first load could overwrite the user's cloud data with the app's local sample data.
**Fix:** A `cloudReady` flag: nothing is written until the first load has finished, and a failed load (`undefined`) never triggers a write.
**Challenge 3:** Querying logs by `uid` and ordering by time needs a composite index.
**Fix:** Store logs in the subcollection `users/{uid}/frictionLogs`, so a plain `orderBy('createdAt')` works, and the security rule `request.auth.uid == uid` protects everything under the user.
**Verification:** Tested against an in-memory fake of Firestore/Auth: data written, local storage wiped, page reloaded, ratings restored from the "cloud" with the same user id. Then repeated against your real project using the screenshots listed in the README.

## Entry 10. Replacing sample data with real movies and artwork

**Goal:** Real, recognisable titles with accurate descriptions, without breaking the adaptive features or stored user data.
**Prompt:** "Replace the invented sample titles with real movies and TV series across my five genres. For each one give year, director or creator, runtime, age rating and a short spoiler-free description in your own words. Keep the genre filters, recommendations and search working. Add optional real posters from TMDB using an API key from an environment variable, with a fallback if it is missing or fails."
**Result:** `data.js` (40 titles), `lib/art.js` (TMDB lookup, cache, `useArt` hook), poster and hero updates.
**Challenge 1:** Old saved data (ratings and watchlist for titles that no longer exist) could crash lists or inflate counts, locally and in Firestore.
**Fix:** New storage keys (`movix2_*`) and filtering of unknown ids when restoring cloud data.
**Challenge 2:** A film can belong to several genres (for example Coco is Family and Comedy), but the chips and recommendations used one genre.
**Fix:** A `genres` array: the chips match any genre; recommendations score every genre of a title.
**Challenge 3:** TMDB failures (no key, offline, rate limit) must never show broken images.
**Fix:** Colour poster underneath, image on top only when it loads; failures are not cached so the next visit retries.
**Verification:** Script checking every title has all fields, valid genres and a sensible description length; browser tests with the TMDB API mocked for both success and failure.

---

## Reflection (write this in your own words)

- Which prompt gave the most useful result, and why?
- Which AI answer was wrong or incomplete, how did you notice, and what did you do?
- What did you change by hand?
