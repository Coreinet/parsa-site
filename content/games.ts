import type { Locale } from '@/content/i18n';

/**
 * Games published under iNET, Parsa's games label. To add a game: add an entry here and a
 * privacy page at app/(en)/games/<slug>/privacy/page.tsx. The /games page, the sitemap and the
 * footer link pick it up from this list. Same rule as content/site.ts: only confirmed facts.
 */
export interface Game {
  slug: string;
  name: string;
  /** One or two plain sentences about the game. */
  summary: string;
  genre: string;
  platform: string;
  /** Short facts shown as chips, e.g. "Free", "Plays offline". */
  facts: string[];
  /** Store listing, when the game is published; leave empty until then. */
  store: string;
}

export const games: Game[] = [
  {
    slug: 'knot-box',
    name: 'Knot Box',
    summary: 'A free puzzle game for Android with levels to clear, a Rush mode to set records in and a world ranking. It plays without an account and without an internet connection.',
    genre: 'Puzzle',
    platform: 'Android',
    facts: ['Free', 'Plays offline', 'No account needed', 'World ranking'],
    store: ''
  }
];

/** The games pages are English only, like the store listings; other languages link to the same pages. */
export const GAMES_PATH = '/games';
export const privacyPath = (slug: string): string => `${GAMES_PATH}/${slug}/privacy`;

export const gamesLabel: Record<Locale, string> = { en: 'Games', fa: 'بازی‌ها', tr: 'Oyunlar' };
