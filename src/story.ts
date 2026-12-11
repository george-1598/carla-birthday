import type { Step } from './lib/api';

// The shape of the case. All the words live in i18n.tsx, one set per language.

export const EPISODES: { step: Step; number: number }[] = [
  { step: 'search', number: 1 },
  { step: 'cipher', number: 2 },
  { step: 'photo', number: 3 },
  { step: 'accuse', number: 4 },
];

export type ClueId = 'page' | 'bookmark' | 'ribbon';
export const CLUE_IDS: ClueId[] = ['page', 'bookmark', 'ribbon'];
export const CLUE_ICONS: Record<ClueId, string> = { page: '📄', bookmark: '🔖', ribbon: '🎀' };

/** Top floor first: this is how the building is drawn. */
export const UNITS: { id: string; clue?: ClueId }[] = [
  { id: 'roof', clue: 'ribbon' },
  { id: '7A' },
  { id: '6A' },
  { id: '5B' },
  { id: '4C', clue: 'bookmark' },
  { id: '3A' },
  { id: '2B' },
  { id: 'mail', clue: 'page' },
];

/** The torn page is the language's cipher sentence, Caesar-shifted by this. */
export const CIPHER_SHIFT = 7;

export const SUSPECTS: { id: string; initials: string }[] = [
  { id: 'lucien', initials: 'LM' },
  { id: 'pemberton', initials: 'MP' },
  { id: 'teddy', initials: 'T' },
  { id: 'agatha', initials: '🐈' },
  { id: 'george', initials: 'G' },
];
