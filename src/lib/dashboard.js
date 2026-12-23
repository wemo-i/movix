// Pure summary of the stored friction events. No sample data lives here: whatever the
// collection holds is what is counted, and an empty collection gives zeros.

const toMs = (e) => {
  const t = e.ts ? Date.parse(e.ts) : NaN;
  return Number.isNaN(t) ? 0 : t;
};

const tally = (rows, pick) => {
  const m = {};
  rows.forEach((r) => {
    const k = pick(r);
    if (k) m[k] = (m[k] || 0) + 1;
  });
  return Object.entries(m).sort((a, b) => b[1] - a[1]);
};

export function summarize(events) {
  const rows = [...events].sort((a, b) => toMs(a) - toMs(b));
  const sessions = new Set(rows.map((r) => r.sessionId).filter(Boolean));
  const users = new Set(rows.map((r) => r.uid).filter(Boolean));

  const errors = rows.filter((r) => r.type === 'error');
  const hesitation = rows.filter((r) => r.type === 'friction');
  const adapt = rows.filter((r) => r.type === 'adapt');
  const undo = rows.filter((r) => r.source === 'simplify_off' || r.source === 'contrast_off');
  const completed = rows.filter((r) => r.source === 'task_complete');

  // A session "recovered" if a task was completed after its first error.
  const bySession = {};
  rows.forEach((r) => {
    if (!r.sessionId) return;
    (bySession[r.sessionId] = bySession[r.sessionId] || []).push(r);
  });
  let withErrors = 0;
  let recovered = 0;
  Object.values(bySession).forEach((list) => {
    const first = list.find((r) => r.type === 'error');
    if (!first) return;
    withErrors += 1;
    if (list.some((r) => r.source === 'task_complete' && toMs(r) >= toMs(first))) recovered += 1;
  });

  const days = tally(rows, (r) => (toMs(r) ? new Date(toMs(r)).toISOString().slice(0, 10) : null)).sort((a, b) =>
    a[0].localeCompare(b[0])
  );

  const moodRows = {};
  rows.filter((r) => String(r.source).startsWith('mood_')).forEach((r) => (moodRows[`${r.uid}|${r.detail}`] = r.source));
  const answers = Object.values(moodRows);

  return {
    likedShare: answers.length ? Math.round((answers.filter((a) => a === 'mood_loved').length / answers.length) * 100) : null,
    total: rows.length,
    users: users.size,
    sessions: sessions.size,
    errors: errors.length,
    hesitation: hesitation.length,
    adapt: adapt.length,
    undo: undo.length,
    undoShare: adapt.length ? Math.round((undo.length / adapt.length) * 100) : null,
    completed: completed.length,
    withErrors,
    recovered,
    recoveryRate: withErrors ? Math.round((recovered / withErrors) * 100) : null,
    errorSources: tally(errors, (r) => r.source),
    hesitationScreens: tally(hesitation, (r) => r.screen),
    adaptTriggers: tally(adapt, (r) => r.source),
    tasks: tally(completed, (r) => r.detail),
    perDay: days,
    latest: rows.length ? toMs(rows[rows.length - 1]) : null,
  };
}
