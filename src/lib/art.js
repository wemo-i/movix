// Optional real artwork (posters + backdrops) from The Movie Database (TMDB).
// Enabled only when VITE_TMDB_KEY is set. Without it, Movix shows generated colour posters.
import { useEffect, useState } from 'react';

const KEY = import.meta.env.VITE_TMDB_KEY;
export const artEnabled = Boolean(KEY);

const CACHE_KEY = 'movix_art_v1';
const inflight = new Map();

function readCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY) || '{}');
  } catch {
    return {};
  }
}

function writeCache(id, art) {
  try {
    const c = readCache();
    c[id] = art; // null = looked up, nothing found
    localStorage.setItem(CACHE_KEY, JSON.stringify(c));
  } catch {
    /* ignore */
  }
}

export const imageUrl = (path, size = 'w342') => `https://image.tmdb.org/t/p/${size}${path}`;

export function getArt(t) {
  if (!artEnabled || !t.name) return Promise.resolve(null);
  const cached = readCache()[t.id];
  if (cached !== undefined) return Promise.resolve(cached);
  if (inflight.has(t.id)) return inflight.get(t.id);

  const kind = t.kind === 'Series' ? 'tv' : 'movie';
  const yearParam = kind === 'tv' ? 'first_air_date_year' : 'year';
  const url =
    `https://api.themoviedb.org/3/search/${kind}?api_key=${encodeURIComponent(KEY)}` +
    `&query=${encodeURIComponent(t.name)}&${yearParam}=${t.year}`;

  const p = fetch(url)
    .then((r) => {
      if (!r.ok) throw new Error(`TMDB ${r.status}`);
      return r.json();
    })
    .then((j) => {
      const hit = (j.results || []).find((x) => x.poster_path);
      const art = hit ? { poster: hit.poster_path, backdrop: hit.backdrop_path || null } : null;
      writeCache(t.id, art);
      return art;
    })
    .catch(() => null) // network or key problem: fall back to the colour poster, and try again next visit
    .finally(() => inflight.delete(t.id));

  inflight.set(t.id, p);
  return p;
}

export function useArt(t) {
  const [art, setArt] = useState(() => (artEnabled ? readCache()[t.id] || null : null));
  useEffect(() => {
    if (!artEnabled) return undefined;
    let alive = true;
    getArt(t).then((a) => {
      if (alive) setArt(a);
    });
    return () => {
      alive = false;
    };
  }, [t.id]); // eslint-disable-line react-hooks/exhaustive-deps
  return art;
}
