import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { SEED_RATINGS, SEED_WATCHLIST, SEED_WATCHED, byId } from './data.js';
import { useAdaptive } from './adaptive/AdaptiveProvider.jsx';
import { cloudEnabled, cloudUid, loadState, saveState } from './lib/logger.js';

const StoreContext = createContext(null);
export const useStore = () => useContext(StoreContext);

function usePersistent(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* ignore */
    }
  }, [key, value]);
  return [value, setValue];
}

export function StoreProvider({ children }) {
  const { completeTask, logEvent } = useAdaptive();

  const [tab, setTab] = useState('home');
  const [stack, setStack] = useState([]); // views above the tab: details, reviews, rate, lab
  const [watchlist, setWatchlist] = usePersistent('movix2_watchlist', SEED_WATCHLIST);
  const [watched, setWatched] = usePersistent('movix2_watched', SEED_WATCHED);
  const [ratings, setRatings] = usePersistent('movix2_ratings', SEED_RATINGS);
  const [recent, setRecent] = usePersistent('movix2_recent', []);
  const [simulateFail, setSimulateFail] = useState(false);
  const [query, setQuery] = useState('');
  const [genre, setGenre] = useState('All');
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);
  const focusSearchRef = useRef(false);

  // ---- Firebase sync (bonus): retrieve the user's saved data on start, then store every change.
  const [cloud, setCloud] = useState({
    status: cloudEnabled ? 'connecting' : 'off', // off | connecting | saving | synced | error
    uid: null,
    lastSync: null,
  });
  const cloudReady = useRef(false); // never write local seed data over cloud data before the first load finishes

  useEffect(() => {
    if (!cloudEnabled) return undefined;
    let cancelled = false;
    (async () => {
      const saved = await loadState();
      if (cancelled) return;
      if (saved === undefined) {
        setCloud((c) => ({ ...c, status: 'error' }));
        return;
      }
      if (saved) {
        // Ignore ids that no longer exist in the catalogue (e.g. data saved by an older version).
        const known = (list) => (Array.isArray(list) ? list.filter((id) => byId(id)) : null);
        const ratingsOk = saved.ratings
          ? Object.fromEntries(Object.entries(saved.ratings).filter(([id]) => byId(id)))
          : null;
        if (ratingsOk) setRatings(ratingsOk);
        if (known(saved.watchlist)) setWatchlist(known(saved.watchlist));
        if (known(saved.watched)) setWatched(known(saved.watched));
        logEvent('user', 'cloud_state_loaded', `${Object.keys(ratingsOk || {}).length} ratings restored`);
      }
      const uid = await cloudUid();
      if (cancelled) return;
      cloudReady.current = true;
      setCloud({ status: 'synced', uid, lastSync: Date.now() });
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const syncNow = useCallback(async () => {
    if (!cloudEnabled || !cloudReady.current) return false;
    setCloud((c) => ({ ...c, status: 'saving' }));
    const ok = await saveState({ ratings, watchlist, watched });
    setCloud((c) => ({ ...c, status: ok ? 'synced' : 'error', lastSync: ok ? Date.now() : c.lastSync }));
    return ok;
  }, [ratings, watchlist, watched]);

  useEffect(() => {
    if (!cloudEnabled || !cloud.uid) return undefined;
    const id = setTimeout(() => {
      syncNow();
    }, 800); // debounce: one write per burst of changes
    return () => clearTimeout(id);
  }, [syncNow, cloud.uid]);

  const dismissToast = useCallback(() => {
    clearTimeout(toastTimer.current);
    setToast(null);
  }, []);

  const showToast = useCallback((t) => {
    clearTimeout(toastTimer.current);
    setToast(t);
    toastTimer.current = setTimeout(() => setToast(null), t.ms || 5000);
  }, []);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const openTab = useCallback((t) => {
    setTab(t);
    setStack([]);
  }, []);
  const push = useCallback((view) => setStack((s) => [...s, view]), []);
  const pop = useCallback(() => setStack((s) => s.slice(0, -1)), []);

  const commitSearch = useCallback(
    (q) => {
      const v = q.trim();
      if (!v) return;
      setRecent((r) => [v, ...r.filter((x) => x.toLowerCase() !== v.toLowerCase())].slice(0, 4));
    },
    [setRecent]
  );

  const addToWatchlist = useCallback(
    (id) => {
      if (watchlist.includes(id)) return; // duplicate prevention
      setWatchlist((w) => [id, ...w]);
      completeTask('add_watchlist');
      showToast({ text: 'Added to Watchlist ✓', label: 'View', onClick: () => openTab('watchlist') });
    },
    [watchlist, setWatchlist, completeTask, showToast, openTab]
  );

  const removeFromWatchlist = useCallback(
    (id) => {
      const t = byId(id);
      setWatchlist((w) => w.filter((x) => x !== id));
      logEvent('user', 'watchlist_remove', t ? t.name : id);
      showToast({
        text: `Removed “${t ? t.name : id}” from Watchlist`,
        label: 'Undo',
        ms: 7000,
        onClick: () => setWatchlist((w) => (w.includes(id) ? w : [id, ...w])),
      });
    },
    [setWatchlist, logEvent, showToast]
  );

  const toggleWatched = useCallback(
    (id) => {
      const was = watched.includes(id);
      setWatched((w) => (was ? w.filter((x) => x !== id) : [...w, id]));
      // A watched title with no rating goes to the Watchlist, so it can be rated later.
      if (!was && !ratings[id]) setWatchlist((w) => (w.includes(id) ? w : [id, ...w]));
      logEvent('user', was ? 'unmark_watched' : 'mark_watched', id);
      showToast({ text: was ? 'Removed from watched' : 'Marked as watched ✓' });
    },
    [watched, ratings, setWatched, setWatchlist, logEvent, showToast]
  );

  const [moods, setMoods] = usePersistent('movix2_moods', {});
  const setMood = useCallback(
    (id, mood) => {
      setMoods((m) => ({ ...m, [id]: mood }));
      logEvent('user', `mood_${mood}`, id);
      showToast({ text: 'Thanks for telling us' });
    },
    [setMoods, logEvent, showToast]
  );

  const saveRating = useCallback(
    (id, stars, text) => {
      setRatings((r) => ({ ...r, [id]: { stars, text, ts: Date.now() } }));
      setWatched((w) => (w.includes(id) ? w : [...w, id]));
      completeTask('rate_title');
      pop();
      showToast({ text: 'Your rating was saved', label: 'History', onClick: () => openTab('history') });
    },
    [setRatings, setWatched, completeTask, pop, showToast, openTab]
  );

  const value = {
    tab,
    stack,
    openTab,
    push,
    pop,
    watchlist,
    watched,
    ratings,
    recent,
    commitSearch,
    addToWatchlist,
    removeFromWatchlist,
    saveRating,
    toggleWatched,
    moods,
    setMood,
    simulateFail,
    setSimulateFail,
    query,
    setQuery,
    genre,
    setGenre,
    toast,
    showToast,
    dismissToast,
    focusSearchRef,
    cloud,
    syncNow,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}
