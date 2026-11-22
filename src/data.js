export const GENRES = ['All', 'Thriller', 'Drama', 'Family', 'Sci-Fi', 'Comedy'];

export const TITLES = [
  {
    id: 'midnight-echo',
    name: 'Midnight Echo',
    kind: 'Series',
    year: 2025,
    genre: 'Thriller',
    rating: 4.6,
    votes: 1240,
    colors: ['#1f4a73', '#0e1e30'],
    desc: 'A night-shift detective follows a trail of anonymous voice messages that always arrive one minute before a crime. As the clues stack up, she realises the caller knows her better than she knows herself.',
  },
  {
    id: 'paper-moons',
    name: 'Paper Moons',
    kind: 'Movie',
    year: 2024,
    genre: 'Family',
    rating: 4.7,
    votes: 980,
    colors: ['#5b3f93', '#241a3d'],
    desc: 'Three siblings fold a paper moon that grants one small wish every night. Warm, funny and suitable for the whole family.',
  },
  {
    id: 'desert-run',
    name: 'Desert Run',
    kind: 'Movie',
    year: 2023,
    genre: 'Thriller',
    rating: 4.1,
    votes: 640,
    colors: ['#c98a2b', '#5a3511'],
    desc: 'A courier crossing the desert realises the package she carries is the reason someone is following her.',
  },
  {
    id: 'neon-harbor',
    name: 'Neon Harbor',
    kind: 'Series',
    year: 2025,
    genre: 'Thriller',
    rating: 4.3,
    votes: 870,
    colors: ['#1a8b93', '#0b3a40'],
    desc: 'A port city where every shipment hides a secret and every informant has a price.',
  },
  {
    id: 'quiet-orbit',
    name: 'Quiet Orbit',
    kind: 'Series',
    year: 2024,
    genre: 'Sci-Fi',
    rating: 4.5,
    votes: 1105,
    colors: ['#2c8a5a', '#0f3a26'],
    desc: 'The crew of a silent research station notices that their radio is answering messages nobody sent.',
  },
  {
    id: 'the-last-ledger',
    name: 'The Last Ledger',
    kind: 'Movie',
    year: 2022,
    genre: 'Thriller',
    rating: 4.4,
    votes: 720,
    colors: ['#a2412f', '#3d1710'],
    desc: 'An accountant discovers a hidden column in the books of a family firm and has one night to decide who to tell.',
  },
  {
    id: 'little-lantern',
    name: 'Little Lantern',
    kind: 'Movie',
    year: 2024,
    genre: 'Family',
    rating: 4.2,
    votes: 510,
    colors: ['#c47a3a', '#4a2a12'],
    desc: 'A village lantern-maker teaches a lost visitor how to light the way home.',
  },
  {
    id: 'salt-road',
    name: 'Salt Road',
    kind: 'Series',
    year: 2023,
    genre: 'Drama',
    rating: 4.0,
    votes: 430,
    colors: ['#6b7f86', '#26343a'],
    desc: 'Two families who share a trade route and an old grudge are forced to travel together one last season.',
  },
];

export const byId = (id) => TITLES.find((t) => t.id === id);

const REVIEWS = [
  { id: 1, user: 'Noor', ago: '2d ago', stars: 5, spoiler: false, text: 'Gripping from the first episode. The pacing kept me hooked and the cast is excellent.' },
  { id: 2, user: 'Fahad', ago: '1w ago', stars: 4, spoiler: true, text: 'The reveal in the finale is clever, but the middle episodes slow down a lot.' },
  { id: 3, user: 'Sara', ago: '2w ago', stars: 4, spoiler: false, text: 'Strong ending, though the middle episodes slow down a bit.' },
];
export const reviewsFor = () => REVIEWS;

export const SEED_RATINGS = {
  'midnight-echo': { stars: 4, text: 'Strong ending, but the middle episodes dragged.', ts: Date.now() - 2 * 86400000 },
  'paper-moons': { stars: 5, text: 'Perfect pick for a family movie night.', ts: Date.now() - 3 * 86400000 },
  'neon-harbor': { stars: 5, text: 'Moody, tense and beautifully shot.', ts: Date.now() - 6 * 86400000 },
};

/**
 * "Recommended for you": ranks unseen titles by the user's genre affinity.
 * affinity(genre) = sum over rated titles of (stars - 3). Fully explainable, which is
 * why each result carries a "because you rated ..." reason (Nielsen H1).
 */
export function recommend(ratings, limit = 3) {
  const affinity = {};
  const best = {};
  Object.entries(ratings).forEach(([id, r]) => {
    const t = byId(id);
    if (!t) return;
    affinity[t.genre] = (affinity[t.genre] || 0) + (r.stars - 3);
    if (!best[t.genre] || r.stars > best[t.genre]) best[t.genre] = r.stars;
  });
  return TITLES.filter((t) => !ratings[t.id])
    .map((t) => ({
      ...t,
      score: (affinity[t.genre] || 0) * 10 + t.rating,
      reason: affinity[t.genre] > 0 ? `Because you rated ${t.genre} ${best[t.genre]}★` : 'Popular with other viewers',
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export function tasteSummary(ratings) {
  const counts = {};
  let total = 0;
  const entries = Object.values(ratings);
  Object.entries(ratings).forEach(([id, r]) => {
    const t = byId(id);
    if (t) counts[t.genre] = (counts[t.genre] || 0) + 1;
    total += r.stars;
  });
  const topGenres = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([g]) => g);
  return { topGenres, average: entries.length ? (total / entries.length).toFixed(1) : '0.0', count: entries.length };
}
