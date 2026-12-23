export const GENRES = ['All', 'Thriller', 'Drama', 'Family', 'Sci-Fi', 'Comedy'];

/*
 * Real titles. Descriptions are short, spoiler-free summaries written for Movix.
 * `imdb` is the approximate public audience score out of 10 (it is converted to the app's
 * 5-star scale below). Scores drift over time, so treat them as approximate.
 * `age` is the usual US certificate (MPA / TV rating) so families can judge suitability.
 */
const RAW = [
  // ----- Thriller
  { name: 'Se7en', year: 1995, genres: ['Thriller', 'Drama'], imdb: 8.6, runtime: '127 min', age: 'R', by: 'Directed by David Fincher',
    desc: 'Two detectives, one close to retirement and one new to the city, chase a killer who stages each crime around the seven deadly sins.' },
  { name: 'The Silence of the Lambs', year: 1991, genres: ['Thriller', 'Drama'], imdb: 8.6, runtime: '118 min', age: 'R', by: 'Directed by Jonathan Demme',
    desc: 'An FBI trainee is sent to consult an imprisoned psychiatrist who may hold the key to catching a serial killer.' },
  { name: 'Parasite', year: 2019, genres: ['Thriller', 'Drama'], imdb: 8.5, runtime: '132 min', age: 'R', by: 'Directed by Bong Joon-ho',
    desc: 'A struggling family schemes its way into the lives of a wealthy household, and the arrangement grows more complicated than anyone planned.' },
  { name: 'Shutter Island', year: 2010, genres: ['Thriller', 'Drama'], imdb: 8.2, runtime: '138 min', age: 'R', by: 'Directed by Martin Scorsese',
    desc: 'A U.S. marshal investigates the disappearance of a patient from a remote hospital for the criminally insane, while a storm cuts the island off.' },
  { name: 'The Prestige', year: 2006, genres: ['Thriller', 'Drama'], imdb: 8.5, runtime: '130 min', age: 'PG-13', by: 'Directed by Christopher Nolan',
    desc: 'Two rival stage magicians in Victorian London push their rivalry, and their secrets, further and further in pursuit of the perfect trick.' },
  { name: 'Prisoners', year: 2013, genres: ['Thriller', 'Drama'], imdb: 8.1, runtime: '153 min', age: 'R', by: 'Directed by Denis Villeneuve',
    desc: 'When two young girls disappear, a desperate father and a determined detective search for them in very different ways.' },
  { name: 'Gone Girl', year: 2014, genres: ['Thriller', 'Drama'], imdb: 8.1, runtime: '149 min', age: 'R', by: 'Directed by David Fincher',
    desc: 'On his fifth anniversary, a man reports his wife missing, and the media spotlight starts to reveal what their marriage was really like.' },
  { name: 'Knives Out', year: 2019, genres: ['Thriller', 'Comedy'], imdb: 7.9, runtime: '130 min', age: 'PG-13', by: 'Directed by Rian Johnson',
    desc: 'A famous crime novelist is found dead after his birthday party, and a sharp-witted detective questions his unusual family.' },
  { name: 'The Dark Knight', year: 2008, genres: ['Thriller', 'Drama'], imdb: 9.0, runtime: '152 min', age: 'PG-13', by: 'Directed by Christopher Nolan',
    desc: 'Batman faces a new criminal mastermind who pushes Gotham City, and the hero himself, to their limits.' },
  // ----- Sci-Fi
  { name: 'Inception', year: 2010, genres: ['Sci-Fi', 'Thriller'], imdb: 8.8, runtime: '148 min', age: 'PG-13', by: 'Directed by Christopher Nolan',
    desc: 'A skilled thief who steals secrets from people\'s dreams is offered a chance at redemption, but only if he can plant an idea instead.' },
  { name: 'Interstellar', year: 2014, genres: ['Sci-Fi', 'Drama'], imdb: 8.7, runtime: '169 min', age: 'PG-13', by: 'Directed by Christopher Nolan',
    desc: 'With Earth running out of options, a former pilot joins a mission through a wormhole to find humanity a new home.' },
  { name: 'The Matrix', year: 1999, genres: ['Sci-Fi', 'Thriller'], imdb: 8.7, runtime: '136 min', age: 'R', by: 'Directed by the Wachowskis',
    desc: 'A hacker discovers that everyday reality is not what it seems and is drawn into a rebellion against those who control it.' },
  { name: 'Arrival', year: 2016, genres: ['Sci-Fi', 'Drama'], imdb: 7.9, runtime: '116 min', age: 'PG-13', by: 'Directed by Denis Villeneuve',
    desc: 'When mysterious spacecraft appear around the world, a linguist is recruited to find a way to communicate with the visitors.' },
  { name: 'Blade Runner 2049', year: 2017, genres: ['Sci-Fi', 'Thriller'], imdb: 8.0, runtime: '164 min', age: 'R', by: 'Directed by Denis Villeneuve',
    desc: 'A new blade runner uncovers a long-buried secret that could upend what is left of society, and sets out to find a man who vanished decades ago.' },
  { name: 'The Martian', year: 2015, genres: ['Sci-Fi', 'Drama'], imdb: 8.0, runtime: '144 min', age: 'PG-13', by: 'Directed by Ridley Scott',
    desc: 'An astronaut is left behind on Mars and must use his science skills and humour to survive until a rescue can be organised.' },
  { name: 'WALL·E', year: 2008, genres: ['Sci-Fi', 'Family'], imdb: 8.4, runtime: '98 min', age: 'G', by: 'Directed by Andrew Stanton',
    desc: 'A lonely waste-collecting robot on an abandoned Earth finds a new purpose when a sleek probe robot arrives.' },
  // ----- Drama
  { name: 'The Shawshank Redemption', year: 1994, genres: ['Drama'], imdb: 9.3, runtime: '142 min', age: 'R', by: 'Directed by Frank Darabont',
    desc: 'A banker sentenced to life in prison forms an unlikely friendship and slowly finds ways to hold on to hope.' },
  { name: 'Forrest Gump', year: 1994, genres: ['Drama', 'Comedy'], imdb: 8.8, runtime: '142 min', age: 'PG-13', by: 'Directed by Robert Zemeckis',
    desc: 'A kind-hearted man with a low IQ drifts through several decades of American history, always staying true to the people he loves.' },
  { name: 'Whiplash', year: 2014, genres: ['Drama'], imdb: 8.5, runtime: '106 min', age: 'R', by: 'Directed by Damien Chazelle',
    desc: 'A young jazz drummer enrolls at a top music school where an intense teacher pushes him to the edge in search of greatness.' },
  { name: 'Good Will Hunting', year: 1997, genres: ['Drama'], imdb: 8.3, runtime: '126 min', age: 'R', by: 'Directed by Gus Van Sant',
    desc: 'A janitor at a university turns out to be a mathematical genius, and a therapist helps him face what is holding him back.' },
  { name: 'The Pursuit of Happyness', year: 2006, genres: ['Drama'], imdb: 8.0, runtime: '117 min', age: 'PG-13', by: 'Directed by Gabriele Muccino',
    desc: 'A struggling salesman and his young son face homelessness while he competes for a place in a demanding stockbroker training programme.' },
  { name: 'The Intouchables', year: 2011, genres: ['Comedy', 'Drama'], imdb: 8.5, runtime: '112 min', age: 'R', by: 'Directed by Olivier Nakache and Éric Toledano',
    desc: 'A wealthy man who uses a wheelchair hires an energetic young man from the suburbs as his carer, and an unexpected friendship begins.' },
  // ----- Family
  { name: 'Spirited Away', year: 2001, genres: ['Family', 'Drama'], imdb: 8.6, runtime: '125 min', age: 'PG', by: 'Directed by Hayao Miyazaki',
    desc: 'A ten-year-old girl wanders into a world of spirits and must work in a bathhouse to free her parents and find her way home.' },
  { name: 'Coco', year: 2017, genres: ['Family', 'Comedy'], imdb: 8.4, runtime: '105 min', age: 'PG', by: 'Directed by Lee Unkrich',
    desc: 'A boy who dreams of becoming a musician crosses into the Land of the Dead to uncover the story behind his family\'s ban on music.' },
  { name: 'Toy Story', year: 1995, genres: ['Family', 'Comedy'], imdb: 8.3, runtime: '81 min', age: 'G', by: 'Directed by John Lasseter',
    desc: 'A cowboy doll feels threatened when a flashy new space-ranger toy arrives, until the two are lost together and must find their way back.' },
  { name: 'The Lion King', year: 1994, genres: ['Family', 'Drama'], imdb: 8.5, runtime: '88 min', age: 'G', by: 'Directed by Roger Allers and Rob Minkoff',
    desc: 'A young lion prince flees his kingdom after tragedy and must decide what kind of leader he wants to be.' },
  { name: 'Inside Out', year: 2015, genres: ['Family', 'Comedy'], imdb: 8.1, runtime: '95 min', age: 'PG', by: 'Directed by Pete Docter',
    desc: 'Inside the mind of a young girl, her emotions Joy, Sadness, Anger, Fear and Disgust try to guide her through a big move to a new city.' },
  { name: 'Up', year: 2009, genres: ['Family', 'Comedy'], imdb: 8.3, runtime: '96 min', age: 'PG', by: 'Directed by Pete Docter',
    desc: 'An elderly widower ties thousands of balloons to his house and sets off for South America, with an eager young stowaway on the porch.' },
  { name: 'Finding Nemo', year: 2003, genres: ['Family', 'Comedy'], imdb: 8.2, runtime: '100 min', age: 'G', by: 'Directed by Andrew Stanton',
    desc: 'A worried clownfish crosses the ocean with a forgetful friend to find his son, who has been taken from the reef.' },
  { name: 'How to Train Your Dragon', year: 2010, genres: ['Family', 'Comedy'], imdb: 8.1, runtime: '98 min', age: 'PG', by: 'Directed by Chris Sanders and Dean DeBlois',
    desc: 'A young Viking who is expected to fight dragons instead befriends one, and begins to change how his village sees them.' },
  { name: 'Paddington 2', year: 2017, genres: ['Family', 'Comedy'], imdb: 7.8, runtime: '103 min', age: 'PG', by: 'Directed by Paul King',
    desc: 'Paddington takes odd jobs to buy a special gift for his aunt, but the gift is stolen and he is wrongly blamed.' },
  // ----- Comedy
  { name: 'The Grand Budapest Hotel', year: 2014, genres: ['Comedy', 'Drama'], imdb: 8.1, runtime: '99 min', age: 'R', by: 'Directed by Wes Anderson',
    desc: 'A devoted hotel concierge and his young lobby boy are caught up in the theft of a priceless painting and a family feud.' },
  { name: 'Groundhog Day', year: 1993, genres: ['Comedy'], imdb: 8.0, runtime: '101 min', age: 'PG', by: 'Directed by Harold Ramis',
    desc: 'A grumpy weatherman finds himself living the same day over and over, and slowly learns what to do with it.' },
  { name: 'Back to the Future', year: 1985, genres: ['Comedy', 'Sci-Fi'], imdb: 8.5, runtime: '116 min', age: 'PG', by: 'Directed by Robert Zemeckis',
    desc: 'A teenager is accidentally sent thirty years into the past in a scientist\'s time machine and must make sure his parents fall in love.' },
  { name: 'Home Alone', year: 1990, genres: ['Comedy', 'Family'], imdb: 7.7, runtime: '103 min', age: 'PG', by: 'Directed by Chris Columbus',
    desc: 'Accidentally left behind at Christmas, eight-year-old Kevin has to defend his house from two clumsy burglars.' },
  // ----- Series
  { name: 'Breaking Bad', kind: 'Series', year: 2008, genres: ['Thriller', 'Drama'], imdb: 9.5, runtime: '5 seasons', age: 'TV-MA', by: 'Created by Vince Gilligan',
    desc: 'A high-school chemistry teacher facing a serious diagnosis turns to a dangerous new line of work to provide for his family.' },
  { name: 'Chernobyl', kind: 'Series', year: 2019, genres: ['Drama', 'Thriller'], imdb: 9.3, runtime: '5 episodes', age: 'TV-MA', by: 'Created by Craig Mazin',
    desc: 'A dramatisation of the 1986 nuclear disaster and the people who worked to contain it and uncover the truth.' },
  { name: 'Stranger Things', kind: 'Series', year: 2016, genres: ['Sci-Fi', 'Thriller'], imdb: 8.7, runtime: '5 seasons', age: 'TV-14', by: 'Created by the Duffer Brothers',
    desc: 'When a boy vanishes in a small 1980s town, his friends and family uncover secret experiments and something strange next door.' },
  { name: 'Friends', kind: 'Series', year: 1994, genres: ['Comedy'], imdb: 8.9, runtime: '10 seasons', age: 'TV-14', by: 'Created by David Crane and Marta Kauffman',
    desc: 'Six friends in New York share jobs, relationships and a lot of time at their favourite coffee shop.' },
  { name: 'Avatar: The Last Airbender', kind: 'Series', year: 2005, genres: ['Family', 'Sci-Fi'], imdb: 9.3, runtime: '3 seasons', age: 'TV-Y7', by: 'Created by Michael Dante DiMartino and Bryan Konietzko',
    desc: 'A young boy who can master all four elements travels with his friends to end a long war and restore balance to the world.' },
];

const slug = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

// Placeholder poster colours (used when no artwork is available), derived from the title.
function colorsFor(name) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return [`hsl(${h} 45% 34%)`, `hsl(${(h + 30) % 360} 50% 14%)`];
}

export const TITLES = RAW.map((t) => ({
  kind: 'Movie',
  ...t,
  id: slug(t.name),
  genre: t.genres[0], // primary genre (used for the poster label and recommendations)
  rating: Math.round((t.imdb / 2) * 10) / 10, // 5-star scale
  colors: colorsFor(t.name),
}));

export const byId = (id) => TITLES.find((t) => t.id === id);

export const POPULAR_IDS = ['the-dark-knight', 'parasite', 'spirited-away', 'inception', 'coco', 'the-shawshank-redemption'];

// Plain sample reviews (not from real users) so the Reviews screen can be demonstrated.
const REVIEWS = [
  { id: 1, user: 'Noor', ago: '2d ago', stars: 5, spoiler: false, text: 'Gripping from the start. The pacing kept me hooked and the performances are excellent.' },
  { id: 2, user: 'Fahad', ago: '1w ago', stars: 4, spoiler: true, text: 'The final act reveals more than I expected, but it works. A little slow in the middle.' },
  { id: 3, user: 'Sara', ago: '2w ago', stars: 4, spoiler: false, text: 'Strong ending, though the middle drags a bit. Worth watching with friends.' },
];
export const reviewsFor = () => REVIEWS;

export const SEED_RATINGS = {
  inception: { stars: 4, text: 'Clever and gripping, though I needed a second watch.', ts: Date.now() - 2 * 86400000 },
  coco: { stars: 5, text: 'Perfect pick for a family movie night.', ts: Date.now() - 3 * 86400000 },
  se7en: { stars: 5, text: 'Dark, tense and beautifully shot.', ts: Date.now() - 6 * 86400000 },
};

export const SEED_WATCHLIST = ['interstellar', 'spirited-away', 'the-grand-budapest-hotel'];
export const SEED_WATCHED = ['spirited-away'];

/**
 * "Recommended for you": ranks unrated titles by the user's genre affinity.
 * affinity(genre) = sum over rated titles of (stars - 3), counted for every genre of the title.
 * Fully explainable, which is why each result carries a "because you rated ..." reason (Nielsen H1).
 */
export function recommend(ratings, limit = 3, watched = []) {
  const affinity = {};
  const best = {};
  Object.entries(ratings).forEach(([id, r]) => {
    const t = byId(id);
    if (!t) return;
    t.genres.forEach((g) => {
      affinity[g] = (affinity[g] || 0) + (r.stars - 3);
      if (!best[g] || r.stars > best[g]) best[g] = r.stars;
    });
  });
  return TITLES.filter((t) => !ratings[t.id] && !watched.includes(t.id))
    .map((t) => {
      const score = t.genres.reduce((sum, g) => sum + (affinity[g] || 0), 0) * 10 + t.rating;
      const liked = t.genres.filter((g) => affinity[g] > 0).sort((a, b) => affinity[b] - affinity[a])[0];
      return {
        ...t,
        score,
        reason: liked ? `Because you rated ${liked} ${best[liked]}★` : 'Popular with other viewers',
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export function tasteSummary(ratings) {
  const counts = {};
  let total = 0;
  const entries = Object.entries(ratings).filter(([id]) => byId(id));
  entries.forEach(([id, r]) => {
    const t = byId(id);
    t.genres.forEach((g) => {
      counts[g] = (counts[g] || 0) + 1;
    });
    total += r.stars;
  });
  const topGenres = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([g]) => g);
  return {
    topGenres,
    average: entries.length ? (total / entries.length).toFixed(1) : '0.0',
    count: entries.length,
  };
}

/** Home "Popular this week": hides watched/rated titles and puts the user's favourite genres first. */
export function popularFor(ratings, watched, limit = 3) {
  const affinity = {};
  Object.entries(ratings).forEach(([id, r]) => {
    const t = byId(id);
    if (t) t.genres.forEach((g) => (affinity[g] = (affinity[g] || 0) + (r.stars - 3)));
  });
  const score = (t) => t.genres.reduce((sum, g) => sum + (affinity[g] || 0), 0);
  return POPULAR_IDS.filter((id) => !ratings[id] && !watched.includes(id))
    .map(byId)
    .sort((a, b) => score(b) - score(a))
    .slice(0, limit);
}
