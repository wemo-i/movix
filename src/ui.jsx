import { GENRES } from './data.js';
import { useState } from 'react';
import { imageUrl, useArt } from './lib/art.js';

const ICONS = {
  home: (
    <path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="M21 21l-5-5" />
    </>
  ),
  bookmark: <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
    </>
  ),
  back: <path d="M15 5l-7 7 7 7" />,
  trash: (
    <>
      <path d="M4 7h16M10 11v6M14 11v6" />
      <path d="M6 7l1 13h10l1-13M9 7V4h6v3" />
    </>
  ),
  play: <path d="M8 5l11 7-11 7z" fill="currentColor" />,
  check: <path d="M5 12l5 5 9-10" />,
  warn: (
    <>
      <path d="M12 3l10 18H2z" />
      <path d="M12 10v5M12 18v.5" />
    </>
  ),
  chevron: <path d="M9 5l7 7-7 7" />,
};

export function Icon({ name, size = 22 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {ICONS[name]}
    </svg>
  );
}

export function Poster({ t, className = 'poster' }) {
  const art = useArt(t);
  const [failed, setFailed] = useState(false);
  const showImg = art && art.poster && !failed;
  return (
    <div
      className={`${className} has-art`}
      style={{ background: `linear-gradient(160deg, ${t.colors[0]}, ${t.colors[1]})` }}
      aria-hidden="true"
    >
      {!showImg && t.name[0]}
      {showImg && <img src={imageUrl(art.poster)} alt="" loading="lazy" onError={() => setFailed(true)} />}
    </div>
  );
}

export function TitleCard({ t, onOpen, reason, genre }) {
  // Show the genre the user filtered by, not just the first one in the list.
  const shownGenre = genre && t.genres.includes(genre) ? genre : t.genre;
  return (
    <button
      type="button"
      className="card-btn"
      onClick={() => onOpen(t.id)}
      aria-label={`${t.name}, ${shownGenre}, age rating ${t.age}, rated ${t.rating} out of 5`}
    >
      <Poster t={t} />
      <div className="card-name">{t.name}</div>
      <div className="card-meta">
        <span className="star" aria-hidden="true">★</span> {t.rating} · {shownGenre}
      </div>
      <div className="card-meta">Rated <span className="card-age">{t.age}</span></div>
      {reason && <div className="reason">{reason}</div>}
    </button>
  );
}

export function SearchBar({ value, onChange, onSubmit, onFocus, autoFocus, className = '' }) {
  return (
    <form
      className={`search ${className}`}
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit && onSubmit();
      }}
    >
      <Icon name="search" size={20} />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={onFocus}
        autoFocus={autoFocus}
        placeholder="Search movies and series"
        aria-label="Search movies and series"
      />
    </form>
  );
}

export function Chips({ value, onChange, limited = false }) {
  let list = GENRES;
  if (limited) {
    list = GENRES.filter((g) => ['All', 'Thriller', 'Family'].includes(g) || g === value);
  }
  return (
    <div className="chips" role="group" aria-label="Filter by genre">
      {list.map((g) => (
        <button key={g} type="button" className="chip" aria-pressed={value === g} onClick={() => onChange(g)}>
          {g}
        </button>
      ))}
    </div>
  );
}

const STAR_WORDS = ['', 'Poor', 'Fair', 'Good', 'Great', 'Excellent'];
export const starWord = (n) => STAR_WORDS[n] || '';

export function StarRow({ value, onChange, big = false }) {
  return (
    <div className={`stars ${big ? 'big' : ''}`} role="radiogroup" aria-label="Your rating">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`Rate ${n} of 5 stars`}
          className="star-btn"
          onClick={() => onChange(n)}
        >
          <svg width="36" height="36" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path
              d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.3 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z"
              fill={n <= value ? 'var(--gold)' : 'none'}
              stroke={n <= value ? 'var(--gold)' : 'var(--muted)'}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      ))}
    </div>
  );
}

export const starsText = (n) => '★'.repeat(n) + '☆'.repeat(5 - n);

export function BackHeader({ title, onBack }) {
  return (
    <div className="topbar">
      <div className="row">
        <button type="button" className="icon-btn" aria-label="Back" onClick={onBack}>
          <Icon name="back" />
        </button>
        <h1 className="topbar-title">{title}</h1>
      </div>
    </div>
  );
}

export function EmptyState({ icon, title, text, actionLabel, onAction }) {
  return (
    <div className="empty">
      <Icon name={icon} size={44} />
      <h2 className="title">{title}</h2>
      <p className="caption">{text}</p>
      {actionLabel && (
        <button type="button" className="btn primary" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
