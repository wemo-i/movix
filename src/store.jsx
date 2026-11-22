import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { SEED_RATINGS, byId } from './data.js';
import { useAdaptive } from './adaptive/AdaptiveProvider.jsx';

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
  const [watchlist, setWatchlist] = usePersistent('movix_watchlist', ['midnight-echo', 'paper-moons', 'quiet-orbit']);
  const [watched, setWatched] = usePersistent('movix_watched', ['quiet-orbit']);
  const [ratings, setRatings] = usePersistent('movix_ratings', SEED_RATINGS);
  const [recent, setRecent] = usePersistent('movix_recent', []);
  const [simulateFail, setSimulateFail] = useState(false);
  const [query, setQuery] = useState('');
  const [genre, setGenre] = useState('All');
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);
  const focusSearchRef = useRef(false);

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
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}
