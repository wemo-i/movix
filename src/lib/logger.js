// Friction-log storage: localStorage always, Firebase Firestore when configured (bonus).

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

let cached = null;
async function getFirestore() {
  if (!cloudEnabled) return null;
  if (cached) return cached;
  try {
    // Dynamic import keeps Firebase out of the main bundle unless it is configured.
    const [{ initializeApp }, fs] = await Promise.all([
      import('firebase/app'),
      import('firebase/firestore'),
    ]);
    const app = initializeApp(cfg);
    cached = { db: fs.getFirestore(app), fs };
    return cached;
  } catch (err) {
    console.warn('Firebase unavailable, using local log only:', err);
    return null;
  }
}

export async function pushCloud(evt) {
  const c = await getFirestore();
  if (!c) return false;
  try {
    await c.fs.addDoc(c.fs.collection(c.db, 'frictionLogs'), {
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

export async function fetchCloud(count = 20) {
  const c = await getFirestore();
  if (!c) return null;
  try {
    const q = c.fs.query(
      c.fs.collection(c.db, 'frictionLogs'),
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
