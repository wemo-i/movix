// Storage layer.
// - Friction log: always in localStorage; also in Firebase Firestore when configured (bonus).
// - User data (ratings, watchlist, watched): synced to Firestore per anonymous user, so it
//   is restored after reloads and later visits in the same browser.
//
// Firestore layout (all data lives under the signed-in user's own document):
//   users/{uid}/data/state          -> { ratings, watchlist, watched, updatedAt }
//   users/{uid}/frictionLogs/{id}   -> { id, ts, type, source, detail, screen, sessionId, createdAt }

const KEY = 'movix_friction_log';

const cfg = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const cloudEnabled = Boolean(cfg.apiKey && cfg.projectId && cfg.appId);

export const sessionId =
  (typeof crypto !== 'undefined' && crypto.randomUUID && crypto.randomUUID()) ||
  `s-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export function loadLocal() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveLocal(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* storage full or blocked: the in-memory log still works */
  }
}

/* ---------------------------- Firebase ----------------------------- */

let pending = null;

// Lazily loads Firebase, signs in anonymously (re-using the saved session), and caches the result.
function getFirebase() {
  if (!cloudEnabled) return Promise.resolve(null);
  if (pending) return pending;
  pending = (async () => {
    try {
      // Dynamic imports keep Firebase out of the main bundle unless it is configured.
      const [{ initializeApp }, authMod, fs] = await Promise.all([
        import('firebase/app'),
        import('firebase/auth'),
        import('firebase/firestore'),
      ]);
      const app = initializeApp(cfg);
      const auth = authMod.getAuth(app);
      await auth.authStateReady(); // restore the previous anonymous user, if any
      const user = auth.currentUser || (await authMod.signInAnonymously(auth)).user;
      return { db: fs.getFirestore(app), fs, uid: user.uid };
    } catch (err) {
      console.warn('Firebase unavailable, using local data only:', err);
      pending = null; // allow a later retry
      return null;
    }
  })();
  return pending;
}

export async function cloudUid() {
  const c = await getFirebase();
  return c ? c.uid : null;
}

/** Store one friction event. Returns true on success. */
export async function pushCloud(evt) {
  const c = await getFirebase();
  if (!c) return false;
  try {
    await c.fs.addDoc(c.fs.collection(c.db, 'users', c.uid, 'frictionLogs'), {
      ...evt,
      sessionId,
      createdAt: c.fs.serverTimestamp(),
    });
    return true;
  } catch (err) {
    console.warn('Could not write friction event to Firebase:', err);
    return false;
  }
}

/** Retrieve the user's most recent friction events (newest first), or null on failure. */
export async function fetchCloud(count = 20) {
  const c = await getFirebase();
  if (!c) return null;
  try {
    const q = c.fs.query(
      c.fs.collection(c.db, 'users', c.uid, 'frictionLogs'),
      c.fs.orderBy('createdAt', 'desc'),
      c.fs.limit(count)
    );
    const snap = await c.fs.getDocs(q);
    return snap.docs.map((d) => {
      const { createdAt, ...rest } = d.data();
      return { ...rest, id: d.id };
    });
  } catch (err) {
    console.warn('Could not read friction log from Firebase:', err);
    return null;
  }
}

/** Aggregate the user's stored friction events: counts by source, type and screen. */
export async function fetchInsights(max = 200) {
  const rows = await fetchCloud(max);
  if (!rows) return null;
  const count = (key) =>
    Object.entries(
      rows.reduce((acc, r) => {
        acc[r[key]] = (acc[r[key]] || 0) + 1;
        return acc;
      }, {})
    ).sort((a, b) => b[1] - a[1]);
  return { total: rows.length, bySource: count('source'), byType: count('type'), byScreen: count('screen') };
}

/**
 * Load saved user data. Returns the data object, null if nothing is saved yet,
 * or undefined if the request failed (so callers never overwrite cloud data after an error).
 */
export async function loadState() {
  const c = await getFirebase();
  if (!c) return undefined;
  try {
    const snap = await c.fs.getDoc(c.fs.doc(c.db, 'users', c.uid, 'data', 'state'));
    return snap.exists() ? snap.data() : null;
  } catch (err) {
    console.warn('Could not load user data from Firebase:', err);
    return undefined;
  }
}

/** Save user data (ratings, watchlist, watched). Returns true on success. */
export async function saveState(state) {
  const c = await getFirebase();
  if (!c) return false;
  try {
    await c.fs.setDoc(c.fs.doc(c.db, 'users', c.uid, 'data', 'state'), {
      ...state,
      updatedAt: c.fs.serverTimestamp(),
    });
    return true;
  } catch (err) {
    console.warn('Could not save user data to Firebase:', err);
    return false;
  }
}
