import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { loadLocal, saveLocal, pushCloud } from '../lib/logger.js';

/**
 * Adaptive UX engine (Human-Centric AI layer).
 *
 * SENSE   : recordError() counts input errors in a sliding time window; useDwell()
 *           reports hesitation (idle time on a task); a document click listener
 *           detects "rage taps" on non-interactive areas.
 * DECIDE  : simple, explainable rules with thresholds the user/evaluator can see and edit.
 * ADAPT   : `simplified` (cognitive-load reduction) and `contrast` (auto high-contrast).
 * LOG     : every sensed event and every adaptation is written to the friction log.
 * CONTROL : every adaptation can be undone by the user (Nielsen H3).
 */

const AdaptiveContext = createContext(null);
export const useAdaptive = () => useContext(AdaptiveContext);

export const DEFAULT_SETTINGS = {
  dwellMs: 10000, // idle time on a task before it counts as hesitation
  simplifyAfterErrors: 2, // errors inside the window -> simplify the screen
  contrastAfterErrors: 3, // errors inside the window -> high-contrast mode
  errorWindowMs: 60000, // sliding window for counting errors
  contrastAfterDwells: 2, // repeated hesitations (fatigue) -> high-contrast mode
};

function loadSettings() {
  try {
    return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem('movix_settings') || '{}') };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function AdaptiveProvider({ children }) {
  const [settings, setSettings] = useState(loadSettings);
  const [simplified, setSimplified] = useState(false);
  const [contrast, setContrastState] = useState(false);
  const [errorCount, setErrorCount] = useState(0);
  const [dwellCount, setDwellCount] = useState(0);
  const [log, setLog] = useState(loadLocal);
  const [notice, setNotice] = useState(null);

  // Refs mirror state so long-lived event listeners never read stale values.
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const simplifiedRef = useRef(false);
  const contrastRef = useRef(false);
  const autoContrastBlockedRef = useRef(false); // user switched contrast off: do not re-enable automatically
  const errorsRef = useRef([]);
  const dwellRef = useRef(0);
  const screenRef = useRef('home');

  useEffect(() => {
    try {
      localStorage.setItem('movix_settings', JSON.stringify(settings));
    } catch {
      /* ignore */
    }
  }, [settings]);

  const setContext = useCallback((screen) => {
    screenRef.current = screen;
  }, []);

  const logEvent = useCallback((type, source, detail) => {
    const evt = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      ts: new Date().toISOString(),
      type, // error | friction | adapt | recover | user
      source,
      detail,
      screen: screenRef.current,
    };
    setLog((prev) => {
      const next = [evt, ...prev].slice(0, 200);
      saveLocal(next);
      return next;
    });
    pushCloud(evt); // no-op unless Firebase is configured
  }, []);

  const applySimplify = useCallback(
    (reason) => {
      if (simplifiedRef.current) return;
      simplifiedRef.current = true;
      setSimplified(true);
      logEvent('adapt', 'simplify_on', reason);
      setNotice({ kind: 'simplify', text: 'We simplified this screen to make the next step clearer.' });
    },
    [logEvent]
  );

  const applyContrast = useCallback(
    (reason) => {
      if (contrastRef.current || autoContrastBlockedRef.current) return;
      contrastRef.current = true;
      setContrastState(true);
      logEvent('adapt', 'auto_high_contrast', reason);
      setNotice({ kind: 'contrast', text: 'High-contrast mode is on to make the screen easier to read.' });
    },
    [logEvent]
  );

  const recordError = useCallback(
    (source, detail = '') => {
      const now = Date.now();
      const s = settingsRef.current;
      errorsRef.current = [...errorsRef.current.filter((t) => now - t < s.errorWindowMs), now];
      const n = errorsRef.current.length;
      setErrorCount(n);
      logEvent('error', source, detail);
      if (n >= s.simplifyAfterErrors) applySimplify(`${n} errors in ${Math.round(s.errorWindowMs / 1000)}s`);
      if (n >= s.contrastAfterErrors) applyContrast(`${n} errors in ${Math.round(s.errorWindowMs / 1000)}s`);
    },
    [logEvent, applySimplify, applyContrast]
  );

  const reportDwell = useCallback(
    (taskId, ms) => {
      dwellRef.current += 1;
      setDwellCount(dwellRef.current);
      logEvent('friction', 'dwell_exceeded', `${taskId}: no progress for ${Math.round(ms / 1000)}s`);
      applySimplify(`hesitation on ${taskId}`);
      if (dwellRef.current >= settingsRef.current.contrastAfterDwells) {
        applyContrast(`repeated hesitation (${dwellRef.current}x), possible fatigue`);
      }
    },
    [logEvent, applySimplify, applyContrast]
  );

  const completeTask = useCallback(
    (taskId) => {
      errorsRef.current = [];
      dwellRef.current = 0;
      setErrorCount(0);
      setDwellCount(0);
      if (simplifiedRef.current) {
        simplifiedRef.current = false;
        setSimplified(false);
      }
      setNotice((n) => (n && n.kind === 'simplify' ? null : n));
      logEvent('recover', 'task_complete', taskId);
    },
    [logEvent]
  );

  const revertSimplify = useCallback(() => {
    simplifiedRef.current = false;
    setSimplified(false);
    errorsRef.current = [];
    dwellRef.current = 0;
    setErrorCount(0);
    setDwellCount(0);
    setNotice(null);
    logEvent('user', 'simplify_off', 'user chose "Show everything"');
  }, [logEvent]);

  const setContrast = useCallback(
    (on) => {
      contrastRef.current = on;
      setContrastState(on);
      autoContrastBlockedRef.current = !on;
      logEvent('user', on ? 'contrast_on' : 'contrast_off', 'manual toggle');
      if (!on) setNotice((n) => (n && n.kind === 'contrast' ? null : n));
    },
    [logEvent]
  );

  const dismissNotice = useCallback(() => setNotice(null), []);

  const clearLog = useCallback(() => {
    setLog([]);
    saveLocal([]);
  }, []);

  const updateSetting = useCallback((key, value) => {
    setSettings((s) => ({ ...s, [key]: value }));
  }, []);

  // DOM listener: three quick taps on something that is not interactive = frustration.
  useEffect(() => {
    let clicks = [];
    const onClick = (e) => {
      const target = e.target;
      if (target.closest && target.closest('button, a, input, textarea, select, label, [role="button"], [role="radio"], [role="switch"]')) {
        clicks = [];
        return;
      }
      const now = Date.now();
      clicks = [...clicks.filter((t) => now - t < 1200), now];
      if (clicks.length >= 3) {
        clicks = [];
        recordError('rage_tap', '3 quick taps on a non-interactive area');
      }
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [recordError]);

  const value = useMemo(
    () => ({
      settings,
      updateSetting,
      simplified,
      contrast,
      errorCount,
      dwellCount,
      log,
      notice,
      setContext,
      logEvent,
      recordError,
      reportDwell,
      completeTask,
      revertSimplify,
      setContrast,
      dismissNotice,
      clearLog,
      forceSimplify: applySimplify,
    }),
    [
      settings,
      updateSetting,
      simplified,
      contrast,
      errorCount,
      dwellCount,
      log,
      notice,
      setContext,
      logEvent,
      recordError,
      reportDwell,
      completeTask,
      revertSimplify,
      setContrast,
      dismissNotice,
      clearLog,
      applySimplify,
    ]
  );

  return <AdaptiveContext.Provider value={value}>{children}</AdaptiveContext.Provider>;
}
