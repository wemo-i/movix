import { useCallback, useEffect, useState } from 'react';
import { useStore } from './store.jsx';
import { BackHeader } from './ui.jsx';
import { fetchAllEvents, cloudEnabled } from './lib/logger.js';
import { summarize } from './lib/dashboard.js';

const SOURCE_LABELS = {
  search_no_results: 'Search with no results',
  save_no_stars: 'Save with no stars',
  rage_tap: 'Rapid repeated taps',
  save_failed: 'Save failed',
  dwell_exceeded: 'Idle on a task screen',
  simplify_on: 'Simplified view turned on',
  auto_high_contrast: 'High contrast turned on',
  rate_title: 'Rated a title',
  add_watchlist: 'Added to Watchlist',
};
const label = (k) => SOURCE_LABELS[k] || k.replace(/_/g, ' ');

function Bars({ title, rows, empty = 'No events recorded yet.' }) {
  const max = Math.max(1, ...rows.map((r) => r[1]));
  return (
    <section className="panel" style={{ marginBottom: 12 }}>
      <h3 className="title" style={{ marginBottom: 8 }}>{title}</h3>
      {rows.length === 0 && <p className="caption">{empty}</p>}
      {rows.map(([k, v]) => (
        <div key={k} style={{ margin: '8px 0' }}>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <span>{label(k)}</span>
            <b>{v}</b>
          </div>
          <div role="presentation" style={{ height: 10, background: 'var(--surface2)', borderRadius: 5 }}>
            <div style={{ width: `${(v / max) * 100}%`, height: 10, background: 'var(--accent)', borderRadius: 5 }} />
          </div>
        </div>
      ))}
    </section>
  );
}

const pct = (v) => (v === null ? 'n/a' : `${v}%`);

// Proposed targets: [label, key, good, expected]. Higher is better.
const CRITERIA = [
  ['Recovery after an error', 'recoveryRate', 90, 70],
  ['Loved the title', 'likedShare', 70, 50],
];
const verdict = (v, good, ok) => (v === null ? 'No data yet' : v >= good ? '🟢 Good' : v >= ok ? '🟡 Expected' : '🔴 Poor');

export function DashboardView({ s, loadedAt }) {
  return (
    <>
      <div className="stats" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
        <div className="stat"><b>{s.users}</b>Test users</div>
        <div className="stat"><b>{s.sessions}</b>Sessions</div>
        <div className="stat"><b>{s.errors}</b>Input errors</div>
        <div className="stat"><b>{s.hesitation}</b>Hesitation alerts</div>
        <div className="stat"><b>{pct(s.recoveryRate)}</b>Sessions that recovered after an error</div>
        <div className="stat"><b>{pct(s.undoShare)}</b>Adaptations undone by the user</div>
      </div>
      <p className="caption">
        {s.total} stored events from {s.users} anonymous users. Recovery: {s.recovered} of {s.withErrors} sessions with
        an error went on to complete a task. Updated {loadedAt}.
      </p>
      <section className="panel" style={{ marginBottom: 12 }}>
        <h3 className="title" style={{ marginBottom: 8 }}>Against our targets</h3>
        {CRITERIA.map(([name, key, good, ok]) => (
          <p key={key}>
            {name}: <b>{pct(s[key])}</b> · {verdict(s[key], good, ok)}
            <span className="caption" style={{ display: 'block' }}>Good ≥ {good}% · Expected ≥ {ok}% · Poor &lt; {ok}%</span>
          </p>
        ))}
      </section>
      <Bars title="Input errors by cause" rows={s.errorSources} />
      <Bars title="Hesitation alerts by screen" rows={s.hesitationScreens} />
      <Bars title="Adaptive UI triggers" rows={s.adaptTriggers} />
      <Bars title="Tasks completed" rows={s.tasks} />
      <Bars title="Events per day" rows={s.perDay.map(([d, n]) => [d, n])} />
    </>
  );
}

export function Dashboard() {
  const { pop } = useStore();
  const [state, setState] = useState({ status: 'loading' });

  const load = useCallback(async () => {
    setState({ status: 'loading' });
    if (!cloudEnabled) {
      setState({ status: 'error', message: 'Firebase keys are not set in this build, so there is no cloud data to show.' });
      return;
    }
    const r = await fetchAllEvents();
    if (r.error) setState({ status: 'error', message: r.error });
    else setState({ status: 'ready', s: summarize(r.events), loadedAt: new Date().toLocaleTimeString() });
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <>
      <BackHeader title="Monitoring dashboard" onBack={() => (window.location.search ? window.location.assign('/') : pop())} />
      <p className="caption">Live counts from the friction events stored in Firebase Firestore. Nothing here is sample data.</p>
      <button type="button" className="btn" onClick={load} style={{ margin: '10px 0' }}>Refresh</button>
      {state.status === 'loading' && <p role="status">Loading from Firestore…</p>}
      {state.status === 'error' && <div className="banner-error" role="alert"><span>{state.message}</span></div>}
      {state.status === 'ready' && <DashboardView s={state.s} loadedAt={state.loadedAt} />}
    </>
  );
}
