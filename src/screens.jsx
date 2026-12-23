import { useEffect, useMemo, useRef, useState } from 'react';
import { useAdaptive, DEFAULT_SETTINGS } from './adaptive/AdaptiveProvider.jsx';
import { useDwell } from './adaptive/useDwell.js';
import { useStore } from './store.jsx';
import { fetchCloud, fetchInsights, cloudEnabled } from './lib/logger.js';
import { TITLES, byId, popularFor, recommend, reviewsFor, tasteSummary } from './data.js';
import { artEnabled, imageUrl, useArt } from './lib/art.js';
import {
  BackHeader,
  Chips,
  EmptyState,
  Icon,
  Poster,
  SearchBar,
  StarRow,
  TitleCard,
  starWord,
  starsText,
} from './ui.jsx';

/* ------------------------------ Home ------------------------------ */
export function Home() {
  const { simplified } = useAdaptive();
  const { setQuery, genre, setGenre, openTab, push, ratings, watched, focusSearchRef } = useStore();
  useDwell('browse_home');

  const popular = popularFor(ratings, watched);
  const recs = useMemo(() => recommend(ratings, 3, watched), [ratings, watched]);
  const open = (id) => push({ name: 'details', id });
  const pickGenre = (g) => {
    setGenre(g);
    setQuery('');
    openTab('explore');
  };

  return (
    <>
      <div className="topbar">
        <span className="brand">MOVIX</span>
        <button type="button" className="avatar" aria-label="Profile" onClick={() => openTab('profile')}>
          R
        </button>
      </div>

      <SearchBar
        value=""
        onChange={() => {}}
        className={simplified ? 'highlight' : ''}
        onFocus={() => {
          focusSearchRef.current = true;
          openTab('explore');
        }}
      />
      <Chips value={genre} onChange={pickGenre} limited={simplified} />

      <div className="section-head">
        <h2 className="title">Popular this week for you</h2>
        <button type="button" className="link-btn" onClick={() => openTab('explore')}>
          See all
        </button>
      </div>
      <p className="caption">Ordered by your ratings. Watched titles are hidden.</p>
      <div className="grid">
        {popular.map((t) => (
          <TitleCard key={t.id} t={t} onOpen={open} />
        ))}
      </div>

      {!simplified && (
        <>
          <div className="section-head">
            <h2 className="title">Recommended for you</h2>
            <button type="button" className="link-btn" onClick={() => openTab('explore')}>
              See all
            </button>
          </div>
          <div className="grid">
            {recs.map((t) => (
              <TitleCard key={t.id} t={t} onOpen={open} reason={t.reason} />
            ))}
          </div>
        </>
      )}
    </>
  );
}

/* ----------------------------- Explore ---------------------------- */
export function Explore() {
  const { simplified, recordError } = useAdaptive();
  const { query, setQuery, genre, setGenre, push, recent, commitSearch, focusSearchRef } = useStore();
  useDwell('find_title');

  const autoFocus = useRef(focusSearchRef.current).current;
  useEffect(() => {
    focusSearchRef.current = false;
  }, [focusSearchRef]);

  const results = useMemo(
    () =>
      TITLES.filter(
        (t) =>
          t.name.toLowerCase().includes(query.trim().toLowerCase()) && (genre === 'All' || t.genres.includes(genre))
      ),
    [query, genre]
  );

  // Error sensing: an empty result set the user lingers on counts as one input error
  // (debounced, and only once per distinct query + genre).
  const lastError = useRef('');
  useEffect(() => {
    if (results.length > 0) {
      lastError.current = '';
      return undefined;
    }
    const key = `${query}|${genre}`;
    if (lastError.current === key) return undefined;
    const id = setTimeout(() => {
      lastError.current = key;
      recordError('search_no_results', `query="${query}" genre=${genre}`);
    }, 800);
    return () => clearTimeout(id);
  }, [results.length, query, genre, recordError]);

  const open = (id) => {
    commitSearch(query);
    push({ name: 'details', id });
  };

  return (
    <>
      <div className="topbar">
        <h1 className="display">Explore</h1>
      </div>
      <SearchBar
        value={query}
        onChange={setQuery}
        onSubmit={() => commitSearch(query)}
        autoFocus={autoFocus}
        className={simplified ? 'highlight' : ''}
      />
      {!query && recent.length > 0 && (
        <div className="recent">
          <span className="caption">Recent:</span>
          {recent.map((r) => (
            <button key={r} type="button" className="chip" onClick={() => setQuery(r)}>
              {r}
            </button>
          ))}
        </div>
      )}
      <Chips value={genre} onChange={setGenre} limited={simplified} />

      {results.length > 0 ? (
        <>
          <div className="section-head">
            <h2 className="title">{genre === 'All' && !query ? 'All titles' : 'Matching titles'}</h2>
            <span className="caption" aria-live="polite">
              {results.length} {results.length === 1 ? 'result' : 'results'}
            </span>
          </div>
          <div className="grid two">
            {results.map((t) => (
              <TitleCard key={t.id} t={t} onOpen={open} genre={genre} />
            ))}
          </div>
        </>
      ) : (
        <EmptyState
          icon="search"
          title="No results found"
          text={`No titles match “${query || genre}” right now. Try another genre or clear the filters.`}
          actionLabel="Clear Filters"
          onAction={() => {
            setQuery('');
            setGenre('All');
          }}
        />
      )}
    </>
  );
}

/* ------------------------------ Details --------------------------- */
const NO_TITLE = { id: '__none', name: '', kind: 'Movie', year: 0 };

export function Details({ id }) {
  const { simplified } = useAdaptive();
  const { pop, push, watchlist, addToWatchlist, ratings, showToast, watched, toggleWatched, moods, setMood } = useStore();
  useDwell('title_details');
  const [more, setMore] = useState(false);

  const t = byId(id);
  const art = useArt(t || NO_TITLE);
  if (!t) return <BackHeader title="Title Details" onBack={pop} />;
  const inList = watchlist.includes(id);
  const mine = ratings[id];
  const showSecondary = !simplified || more;
  const backdrop = art && (art.backdrop || art.poster) ? imageUrl(art.backdrop || art.poster, 'w780') : null;

  return (
    <>
      <BackHeader title="Title Details" onBack={pop} />
      <div
        className="hero"
        style={{
          background: backdrop
            ? `linear-gradient(rgba(0,0,0,0.25), rgba(0,0,0,0.45)), url(${backdrop}) center / cover`
            : `linear-gradient(170deg, ${t.colors[0]}, ${t.colors[1]})`,
        }}
      >
        <button
          type="button"
          className="play"
          aria-label="Watch preview"
          onClick={() => showToast({ text: 'Preview player is a demo only' })}
        >
          <Icon name="play" size={24} />
        </button>
      </div>

      <div className="stack" style={{ marginTop: 14 }}>
        <div>
          <h2 className="display" style={{ fontSize: '1.375rem' }}>{t.name}</h2>
          <p className="caption">
            {t.kind} · {t.year} · {t.genres.join(', ')}
          </p>
          <p className="caption">
            {t.runtime} · Rated {t.age} · {t.by}
          </p>
          <p style={{ marginTop: 4 }}>
            <span className="star" aria-hidden="true">★</span>{' '}
            <b>{t.rating}</b> <span className="caption">/ 5 audience score</span>
          </p>
        </div>
        <p>{t.desc}</p>
        {mine && (
          <p className="caption">
            Your rating <span className="star" aria-label={`${mine.stars} out of 5`}>{starsText(mine.stars)}</span>
          </p>
        )}

        <button
          type="button"
          className={`btn ${inList ? 'added' : 'primary'} ${simplified && !inList ? 'highlight' : ''}`}
          aria-disabled={inList}
          onClick={() => !inList && addToWatchlist(id)}
        >
          {inList ? '✓ Added to Watchlist' : 'Add to Watchlist'}
        </button>

        <button type="button" className={`btn ${watched.includes(id) ? 'added' : ''}`} aria-pressed={watched.includes(id)} onClick={() => toggleWatched(id)}>
          {watched.includes(id) ? '✓ Watched' : '👁 Mark as watched'}
        </button>
        {watched.includes(id) && (
          <div role="group" aria-label="Did you like it?">
            <p className="caption">Did you like it? (optional)</p>
            <div className="btn-row">
              {[['loved', '😍 Loved'], ['ok', '🙂 Fine'], ['no', '😕 Not for me']].map(([k, label]) => (
                <button key={k} type="button" className={`btn ${moods[id] === k ? 'added' : ''}`} aria-pressed={moods[id] === k} onClick={() => setMood(id, k)}>
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}

        {showSecondary ? (
          <>
            <div className="btn-row">
              <button
                type="button"
                className="btn"
                onClick={() => showToast({ text: 'Preview player is a demo only' })}
              >
                Watch Preview
              </button>
              <button type="button" className="btn" onClick={() => push({ name: 'rate', id })}>
                Rate and Review
              </button>
            </div>
            <button type="button" className="list-btn" onClick={() => push({ name: 'reviews', id })}>
              <span>Viewer Reviews ({reviewsFor(id).length})</span>
              <Icon name="chevron" size={18} />
            </button>
          </>
        ) : (
          <button type="button" className="btn" aria-expanded="false" onClick={() => setMore(true)}>
            More options
          </button>
        )}
      </div>
    </>
  );
}

/* ------------------------------ Reviews --------------------------- */
export function Reviews({ id }) {
  const { pop } = useStore();
  const t = byId(id);
  const [revealed, setRevealed] = useState({});
  const reviews = reviewsFor(id);
  return (
    <>
      <BackHeader title="Viewer Reviews" onBack={pop} />
      <div className="panel row">
        <div className="display" style={{ fontSize: '2.125rem' }}>{t ? t.rating : ''}</div>
        <div>
          <div className="star" aria-hidden="true">★★★★★</div>
          <div className="caption">{reviews.length} sample reviews</div>
        </div>
      </div>
      <ul className="stack" style={{ listStyle: 'none', padding: 0, marginTop: 14 }}>
        {reviews.map((r) => {
          const hidden = r.spoiler && !revealed[r.id];
          return (
            <li key={r.id} className="review">
              <div className="row between">
                <b>{r.user}</b>
                <span className="star" aria-label={`${r.stars} out of 5`}>{starsText(r.stars)}</span>
              </div>
              <div className="caption">{r.ago}</div>
              {r.spoiler && (
                <div style={{ marginTop: 6 }}>
                  <span className="spoiler-tag">
                    <Icon name="warn" size={14} /> Spoiler
                  </span>
                </div>
              )}
              {hidden ? (
                <button
                  type="button"
                  className="reveal"
                  aria-expanded="false"
                  onClick={() => setRevealed((s) => ({ ...s, [r.id]: true }))}
                >
                  This review contains spoilers. Tap to reveal.
                </button>
              ) : (
                <p style={{ marginTop: 6 }}>{r.text}</p>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}

/* ------------------------------- Rate ----------------------------- */
export function Rate({ id }) {
  const { simplified, recordError } = useAdaptive();
  const { pop, saveRating, ratings, simulateFail } = useStore();
  useDwell('rate_title');

  const t = byId(id);
  const existing = ratings[id];
  const [stars, setStars] = useState(existing ? existing.stars : 0); // starts empty: no accidental rating (F4)
  const [text, setText] = useState(existing ? existing.text : '');
  const [showText, setShowText] = useState(false);
  const [error, setError] = useState('');
  const [failed, setFailed] = useState(false);
  const textVisible = !simplified || showText || text.length > 0;

  const submit = () => {
    if (stars === 0) {
      setError('Choose a star rating first.');
      recordError('save_without_rating', 'Save tapped with no stars selected');
      return;
    }
    setError('');
    if (simulateFail) {
      setFailed(true); // F2: keep the user's input and offer Retry
      recordError('save_failed', 'simulated network failure');
      return;
    }
    setFailed(false);
    saveRating(id, stars, text.trim());
  };

  return (
    <>
      <BackHeader title="Rate and Review" onBack={pop} />
      {t && (
        <div className="row">
          <Poster t={t} className="thumb-sm" />
          <div>
            <div className="title">{t.name}</div>
            <div className="caption">{t.kind} · {t.year} · {t.genres.join(', ')}</div>
          </div>
        </div>
      )}

      <h2 className="title" style={{ marginTop: 18, textAlign: 'center' }} id="how">How was it?</h2>
      <StarRow value={stars} onChange={(n) => { setStars(n); setError(''); }} big={simplified} />
      <p className="caption" style={{ textAlign: 'center', minHeight: 22 }} aria-live="polite">
        {stars ? `${stars} / 5 · ${starWord(stars)}` : 'Tap a star to rate'}
      </p>

      {textVisible ? (
        <div className="stack" style={{ marginTop: 12 }}>
          <label htmlFor="review" className="caption">Write a short review (optional)</label>
          <textarea
            id="review"
            value={text}
            maxLength={280}
            onChange={(e) => setText(e.target.value)}
            aria-describedby="review-help"
          />
          <p id="review-help" className="caption">A review is optional. You can save a star rating on its own.</p>
        </div>
      ) : (
        <button type="button" className="btn" style={{ marginTop: 12 }} onClick={() => setShowText(true)}>
          Add a written review (optional)
        </button>
      )}

      {error && (
        <div className="banner-error" role="alert">
          <Icon name="warn" size={20} />
          <span>{error}</span>
        </div>
      )}
      {failed && (
        <div className="banner-error" role="alert">
          <Icon name="warn" size={20} />
          <span>Couldn’t save your rating. Check your connection. Your stars and text are kept.</span>
          <button type="button" onClick={submit}>Retry</button>
        </div>
      )}

      <div className="stack" style={{ marginTop: 16 }}>
        <button
          type="button"
          className={`btn primary ${simplified && stars > 0 ? 'highlight' : ''}`}
          aria-disabled={stars === 0}
          onClick={submit}
        >
          Save Rating
        </button>
        <button type="button" className="btn" onClick={pop}>Cancel</button>
      </div>
    </>
  );
}

/* ----------------------------- Watchlist -------------------------- */
export function Watchlist() {
  const { watchlist, watched, ratings, removeFromWatchlist, push, openTab } = useStore();
  const unrated = (t) => watched.includes(t.id) && !ratings[t.id];
  const [filter, setFilter] = useState('all');
  const [kind, setKind] = useState('all'); // Movies / Series filter (usability test, P03)
  const items = watchlist
    .map(byId)
    .filter(Boolean)
    .filter((t) => kind === 'all' || t.kind === kind)
    .filter((t) => (filter === 'all' ? true : filter === 'watched' ? watched.includes(t.id) : !watched.includes(t.id)))
    .sort((a, b) => unrated(b) - unrated(a));

  return (
    <>
      <div className="topbar">
        <h1 className="display">Watchlist</h1>
      </div>
      {watchlist.length === 0 ? (
        <EmptyState
          icon="bookmark"
          title="Your watchlist is empty"
          text="Save titles you want to watch later and find them here."
          actionLabel="Explore titles"
          onAction={() => openTab('explore')}
        />
      ) : (
        <>
          <p className="caption">{watchlist.length} saved titles</p>
          <div className="segment" role="group" aria-label="Filter by type">
            {[['all', 'All types'], ['Movie', 'Movies'], ['Series', 'TV series']].map(([k, label]) => (
              <button key={k} type="button" className="chip" aria-pressed={kind === k} onClick={() => setKind(k)}>
                {label}
              </button>
            ))}
          </div>
          <div className="segment" role="group" aria-label="Filter by watched status">
            {[['all', 'All'], ['not', 'Not watched'], ['watched', 'Watched']].map(([k, label]) => (
              <button key={k} type="button" className="chip" aria-pressed={filter === k} onClick={() => setFilter(k)}>
                {label}
              </button>
            ))}
          </div>
          {items.length === 0 ? (
            <p className="caption">No titles in this view.</p>
          ) : (
            <ul className="stack" style={{ listStyle: 'none', padding: 0 }}>
              {items.map((t) => (
                <li key={t.id} className="item">
                  <Poster t={t} className="thumb" />
                  <button type="button" className="grow" onClick={() => push({ name: 'details', id: t.id })}>
                    <div className="card-name" style={{ marginTop: 0 }}>{t.name}</div>
                    <div className="card-meta">{t.kind} · {t.year} · {t.genres.join(', ')}</div>
                    <div className="card-meta">
                      <span className="star" aria-hidden="true">★</span> {t.rating}{' '}
                      {watched.includes(t.id) && <span className="badge">Watched</span>}
                    </div>
                  </button>
                  {unrated(t) && (
                    <button type="button" className="chip" aria-label={`Rate ${t.name}`} onClick={() => push({ name: 'rate', id: t.id })}>
                      ★ Rate
                    </button>
                  )}
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label={`Remove ${t.name} from Watchlist`}
                    onClick={() => removeFromWatchlist(t.id)}
                  >
                    <Icon name="trash" size={20} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </>
  );
}

/* ------------------------------ History --------------------------- */
const ago = (ts) => {
  const d = Math.max(1, Math.round((Date.now() - ts) / 86400000));
  return d === 1 ? 'Today' : `${d} days ago`;
};

export function History() {
  const { ratings, push, openTab } = useStore();
  const rows = Object.entries(ratings)
    .map(([id, r]) => ({ id, ...r, t: byId(id) }))
    .filter((r) => r.t)
    .sort((a, b) => b.ts - a.ts);

  return (
    <>
      <div className="topbar">
        <h1 className="display">History</h1>
      </div>
      {rows.length === 0 ? (
        <EmptyState
          icon="clock"
          title="No ratings yet"
          text="Rate a title and it will appear here with your review."
          actionLabel="Explore titles"
          onAction={() => openTab('explore')}
        />
      ) : (
        <>
          <p className="caption">Your previous ratings and reviews</p>
          <ul className="stack" style={{ listStyle: 'none', padding: 0, marginTop: 10 }}>
            {rows.map((r) => (
              <li key={r.id} className="item">
                <Poster t={r.t} className="thumb" />
                <button type="button" className="grow" onClick={() => push({ name: 'details', id: r.id })}>
                  <div className="card-name" style={{ marginTop: 0 }}>{r.t.name}</div>
                  <div className="star" aria-label={`${r.stars} out of 5`}>{starsText(r.stars)}</div>
                  {r.text && <div className="card-meta">{r.text}</div>}
                  <div className="card-meta">{ago(r.ts)}</div>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}

/* ------------------------------ Profile --------------------------- */
export function Profile() {
  const { ratings, watchlist, openTab, push } = useStore();
  const taste = tasteSummary(ratings);
  return (
    <>
      <div className="topbar">
        <h1 className="display">Profile</h1>
      </div>
      <div style={{ textAlign: 'center' }}>
        <div className="avatar" style={{ width: 72, height: 72, margin: '0 auto', fontSize: 28, display: 'grid', placeItems: 'center' }} aria-hidden="true">R</div>
        <h2 className="title" style={{ marginTop: 8 }}>Reem Al-Ghamdi</h2>
        <p className="caption">Movie watcher</p>
      </div>
      <div className="stats">
        <div className="stat"><b>{taste.count}</b><span className="caption">Rated</span></div>
        <div className="stat"><b>{watchlist.length}</b><span className="caption">Watchlist</span></div>
        <div className="stat"><b>{taste.count === 0 ? '–' : taste.average >= 4 ? '😍' : taste.average >= 3 ? '🙂' : '😕'}</b><span className="caption">{taste.count === 0 ? 'Mood' : taste.average >= 4 ? 'Mostly loved' : taste.average >= 3 ? 'Mostly liked' : 'Hard to please'}</span></div>
      </div>

      <h2 className="title">Your taste</h2>
      <div className="recent" style={{ marginBottom: 14 }}>
        {taste.topGenres.length ? (
          taste.topGenres.map((g) => <span key={g} className="pill on">{g}</span>)
        ) : (
          <span className="caption">Rate a few titles to see your taste.</span>
        )}
      </div>

      <div className="stack">
        <button type="button" className="list-btn" onClick={() => openTab('history')}>
          <span>
            <b>My Ratings and Reviews</b>
            <span className="caption" style={{ display: 'block' }}>Everything you have rated</span>
          </span>
          <Icon name="chevron" size={18} />
        </button>
        <button type="button" className="list-btn" onClick={() => push({ name: 'lab' })}>
          <span>
            <b>Adaptive UX Lab</b>
            <span className="caption" style={{ display: 'block' }}>Live sensors, thresholds and friction log</span>
          </span>
          <Icon name="chevron" size={18} />
        </button>
      </div>
      {artEnabled && (
        <p className="caption" style={{ marginTop: 20 }}>
          Posters and backdrops: The Movie Database (TMDB). This product uses the TMDB API but is not endorsed or
          certified by TMDB.
        </p>
      )}
    </>
  );
}

/* --------------------------- Adaptive UX Lab ---------------------- */
function Switch({ label, hint, checked, onChange }) {
  return (
    <button type="button" role="switch" aria-checked={checked} className="switch" onClick={() => onChange(!checked)}>
      <span>
        <b>{label}</b>
        {hint && <span className="caption" style={{ display: 'block' }}>{hint}</span>}
      </span>
      <span className="track" aria-hidden="true" />
    </button>
  );
}

function Slider({ id, label, min, max, step = 1, value, onChange, unit = '' }) {
  return (
    <label className="field" htmlFor={id}>
      <span>{label}: <b>{value}{unit}</b></span>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

export function Lab() {
  const a = useAdaptive();
  const { pop, simulateFail, setSimulateFail, cloud, syncNow } = useStore();
  const { settings } = a;
  const [cloudRows, setCloudRows] = useState(null);
  const [cloudMsg, setCloudMsg] = useState('');
  const [insights, setInsights] = useState(null);

  const loadInsights = async () => {
    setCloudMsg('Loading insights…');
    const data = await fetchInsights();
    if (!data) {
      setCloudMsg('Could not load from Firestore. Check your config, Anonymous sign-in and security rules.');
      return;
    }
    setInsights(data);
    setCloudMsg(`Insights built from ${data.total} stored events.`);
  };

  const cloudLabel = {
    off: 'Off (no Firebase keys)',
    connecting: 'Connecting…',
    saving: 'Saving…',
    synced: 'Synced',
    error: 'Error: check config and rules',
  }[cloud.status];

  const loadCloud = async () => {
    setCloudMsg('Loading…');
    const rows = await fetchCloud(20);
    if (!rows) {
      setCloudMsg('Could not load from Firestore. Check your config and security rules.');
      return;
    }
    setCloudRows(rows);
    setCloudMsg(`${rows.length} events loaded from Firestore.`);
  };

  const exportLog = () => {
    const blob = new Blob([JSON.stringify(a.log, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const el = document.createElement('a');
    el.href = url;
    el.download = 'movix-friction-log.json';
    el.click();
    URL.revokeObjectURL(url);
  };

  const rows = cloudRows || a.log;

  return (
    <>
      <BackHeader title="Adaptive UX Lab" onBack={pop} />
      <p className="caption">
        Movix senses repeated errors and hesitation, then adapts. Everything it senses and every change it makes is
        shown here, and you can undo any adaptation.
      </p>

      <h2 className="title" style={{ margin: '16px 0 8px' }}>Live status</h2>
      <div className="panel" aria-live="polite">
        <div className="row" style={{ flexWrap: 'wrap' }}>
          <span className={`pill ${a.errorCount ? 'on' : ''}`}>Errors (last {Math.round(settings.errorWindowMs / 1000)}s): {a.errorCount}</span>
          <span className={`pill ${a.dwellCount ? 'on' : ''}`}>Hesitations: {a.dwellCount}</span>
          <span className={`pill ${a.simplified ? 'on' : ''}`}>Simplified: {a.simplified ? 'On' : 'Off'}</span>
          <span className={`pill ${a.contrast ? 'on' : ''}`}>High contrast: {a.contrast ? 'On' : 'Off'}</span>
        </div>
      </div>

      <h2 className="title" style={{ margin: '16px 0 8px' }}>Controls</h2>
      <div className="panel">
        <Switch
          label="High-contrast mode"
          hint="Turns on automatically after repeated errors or fatigue"
          checked={a.contrast}
          onChange={a.setContrast}
        />
        <Switch
          label="Simplified view"
          hint="Hides secondary choices and highlights the next step"
          checked={a.simplified}
          onChange={(on) => (on ? a.forceSimplify('manual toggle') : a.revertSimplify())}
        />
        <Switch
          label="Simulate save failure"
          hint="Makes Save Rating fail so you can test Retry"
          checked={simulateFail}
          onChange={setSimulateFail}
        />
      </div>

      <h2 className="title" style={{ margin: '16px 0 8px' }}>Thresholds</h2>
      <div className="panel">
        <Slider id="dwell" label="Hesitation after" min={3} max={30} unit="s" value={Math.round(settings.dwellMs / 1000)} onChange={(v) => a.updateSetting('dwellMs', v * 1000)} />
        <Slider id="simp" label="Simplify after errors" min={1} max={5} value={settings.simplifyAfterErrors} onChange={(v) => a.updateSetting('simplifyAfterErrors', v)} />
        <Slider id="con" label="High contrast after errors" min={2} max={6} value={settings.contrastAfterErrors} onChange={(v) => a.updateSetting('contrastAfterErrors', v)} />
        <div className="btn-row" style={{ marginTop: 12 }}>
          <button type="button" className="btn" onClick={() => a.recordError('demo_error', 'simulated from the Lab')}>Simulate error</button>
          <button type="button" className="btn" onClick={() => a.reportDwell('lab_demo', settings.dwellMs)}>Simulate hesitation</button>
        </div>
        <button
          type="button"
          className="link-btn"
          onClick={() => Object.entries(DEFAULT_SETTINGS).forEach(([k, v]) => a.updateSetting(k, v))}
        >
          Reset thresholds to defaults
        </button>
      </div>

      <h2 className="title" style={{ margin: '16px 0 8px' }}>Cloud database (Firebase)</h2>
      <div className="panel">
        <div className="row" style={{ flexWrap: 'wrap' }}>
          <span className={`pill ${cloud.status === 'synced' ? 'on' : ''}`} role="status">Cloud: {cloudLabel}</span>
          {cloud.uid && <span className="pill">User: {cloud.uid.slice(0, 6)}…</span>}
          {cloud.lastSync && <span className="pill">Last sync: {new Date(cloud.lastSync).toLocaleTimeString()}</span>}
        </div>
        <p className="caption" style={{ marginTop: 8 }}>
          {cloudEnabled
            ? 'Your ratings, watchlist and friction log are stored in Firestore under an anonymous user, and restored automatically when you open Movix again.'
            : 'Add Firebase keys (see README) to store your ratings, watchlist and friction log in the cloud.'}
        </p>
        {cloudEnabled && (
          <>
            <div className="btn-row" style={{ marginTop: 12 }}>
              <button type="button" className="btn" onClick={syncNow}>Sync now</button>
              <button type="button" className="btn" onClick={loadInsights}>Show insights</button>
            </div>
            <button type="button" className="link-btn" onClick={loadCloud}>Load stored events from cloud</button>
            <p className="caption" role="status">{cloudMsg}</p>
            {insights && (
              <div className="stack" data-testid="insights">
                <p><b>{insights.total}</b> events stored</p>
                <p className="caption">
                  Most frequent sources:{' '}
                  {insights.bySource.slice(0, 5).map(([k, n]) => `${k} (${n})`).join(', ') || 'none yet'}
                </p>
                <p className="caption">
                  By screen: {insights.byScreen.slice(0, 5).map(([k, n]) => `${k} (${n})`).join(', ') || 'none yet'}
                </p>
              </div>
            )}
          </>
        )}
      </div>

      <div className="section-head">
        <h2 className="title">Friction log ({rows.length})</h2>
        <span>
          <button type="button" className="link-btn" onClick={exportLog}>Export</button>
          <button type="button" className="link-btn" onClick={() => { a.clearLog(); setCloudRows(null); }}>Clear</button>
        </span>
      </div>
      <p className="caption" style={{ marginBottom: 8 }}>
        {cloudRows ? 'Showing events loaded from Firestore.' : cloudEnabled ? 'Stored on this device and in Firestore.' : 'Stored on this device.'}
        {' '}Clear only removes the local copy.
      </p>
      {rows.length === 0 ? (
        <p className="caption">No events yet. Try tapping Save with no stars, or searching for “Comedy”.</p>
      ) : (
        <ul className="log">
          {rows.map((e) => (
            <li key={e.id} className={`t-${e.type}`}>
              <b>{e.source}</b> · {e.type} · {e.screen} · {e.ts ? new Date(e.ts).toLocaleTimeString() : ''}
              <br />
              {e.detail}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
