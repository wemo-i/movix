import { useEffect } from 'react';
import { useAdaptive } from './AdaptiveProvider.jsx';

/**
 * Hesitation (dwell-time) sensor.
 * Starts an idle timer when a task screen is shown. Any pointer, key, input or scroll
 * event restarts it. If the user makes no progress for `settings.dwellMs`, the engine
 * is told once (the timer only re-arms after the next interaction).
 */
const ACTIVITY_EVENTS = ['pointerdown', 'keydown', 'input', 'scroll'];

export function useDwell(taskId, active = true) {
  const { settings, reportDwell } = useAdaptive();
  const { dwellMs } = settings;

  useEffect(() => {
    if (!active) return undefined;
    let timer;
    let startedAt = Date.now();

    const arm = () => {
      clearTimeout(timer);
      startedAt = Date.now();
      timer = setTimeout(() => reportDwell(taskId, Date.now() - startedAt), dwellMs);
    };

    ACTIVITY_EVENTS.forEach((evt) => window.addEventListener(evt, arm, { passive: true, capture: true }));
    arm();

    return () => {
      clearTimeout(timer);
      ACTIVITY_EVENTS.forEach((evt) => window.removeEventListener(evt, arm, { capture: true }));
    };
  }, [taskId, active, dwellMs, reportDwell]);
}
