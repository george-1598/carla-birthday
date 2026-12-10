import type { Step } from './lib/api';

export const EPISODES: { step: Step; number: number; title: string; teaser: string }[] = [
  { step: 'search', number: 1, title: 'The Mailroom', teaser: 'A box with nothing in it. Search the building.' },
  { step: 'cipher', number: 2, title: 'The Torn Page', teaser: 'Scrambled letters. A wheel. A shift.' },
  { step: 'photo', number: 3, title: 'Exhibit C', teaser: 'A photograph, torn into pieces. Put it back together.' },
  { step: 'accuse', number: 4, title: 'The Usual Suspects', teaser: 'Five residents. One thief. Name them.' },
];

export type ClueId = 'page' | 'bookmark' | 'ribbon';

export interface Unit {
  id: string;
  label: string;
  resident: string;
  text: string;
  clue?: ClueId;
}

// Top floor first: this is how the building is drawn.
export const UNITS: Unit[] = [
  {
    id: 'roof',
    label: 'Roof',
    resident: 'The roof garden',
    text: 'Wind, city lights, a frozen fern. Caught on the railing: a curl of gold gift ribbon. Somebody came up here to wrap something in a hurry.',
    clue: 'ribbon',
  },
  {
    id: '7A',
    label: '7A',
    resident: 'Agatha, the building cat',
    text: 'Agatha is sitting on a pile of birthday cards and will not move. You stare at Agatha. Agatha stares back. Agatha wins.',
  },
  {
    id: '6A',
    label: '6A',
    resident: 'Lucien Marsh, rival podcaster',
    text: 'Soundproof foam, three microphones and a whiteboard that says “HOW TO BEAT CARLA’S PODCAST”. Rude, but not a crime.',
  },
  {
    id: '5B',
    label: '5B',
    resident: 'Mrs. Pemberton, retired soprano',
    text: 'She is practising scales and offers you a slice of cake. You accept. It’s not a clue, but it is excellent cake.',
  },
  {
    id: '4C',
    label: '4C',
    resident: 'The guest flat',
    text: 'A suitcase, a phone charger and a stack of novels. On the pillow: a bookmark from a bookshop, still warm. Whoever is staying here is visiting… family?',
    clue: 'bookmark',
  },
  {
    id: '3A',
    label: '3A',
    resident: 'The super’s storage',
    text: 'Forty-three boxes of Christmas decorations, all labelled “DO NOT TOUCH”. Very festive. Not a clue.',
  },
  {
    id: '2B',
    label: '2B',
    resident: 'Teddy, the doorman (off duty)',
    text: '“Around midnight,” Teddy says, “someone tall-ish with excellent taste walked through the lobby carrying a big paper bag. Smelled like new books.”',
  },
  {
    id: 'mail',
    label: 'Mailroom',
    resident: 'The scene of the crime',
    text: 'Your present’s box, open and empty. Next to it, a page torn out of a book and covered in scrambled capital letters.',
    clue: 'page',
  },
];

export const CLUES: Record<ClueId, { icon: string; name: string; note: string }> = {
  page: { icon: '📄', name: 'Torn page', note: 'Scrambled letters. Someone wrote in code.' },
  bookmark: { icon: '🔖', name: 'Bookshop bookmark', note: 'Found in the guest flat. The thief reads.' },
  ribbon: { icon: '🎀', name: 'Gold ribbon', note: 'From the roof. Something was re-wrapped.' },
};

/** The torn page says this, Caesar-shifted by CIPHER_SHIFT. */
export const CIPHER_PLAIN = 'THE THIEF IS FAMILY';
export const CIPHER_SHIFT = 7;

export interface Suspect {
  id: string;
  name: string;
  role: string;
  alibi: string;
  /** What happens if Carla accuses them (never shown for the right one). */
  wrong: string;
  initials: string;
}

export const SUSPECTS: Suspect[] = [
  {
    id: 'lucien',
    name: 'Lucien Marsh',
    role: 'Rival podcaster, 6A',
    alibi: 'Was live-streaming “Episode 212: Why Carla’s Podcast Is Overrated” all night.',
    wrong: 'Lucien gasps. “I would never steal a present. I’d steal your listeners.” He’s petty, but he’s not family.',
    initials: 'LM',
  },
  {
    id: 'pemberton',
    name: 'Mrs. Pemberton',
    role: 'Retired soprano, 5B',
    alibi: 'Hasn’t left 5B since 1997. Cake is delivered.',
    wrong: 'Mrs. Pemberton hits a high C of pure outrage. She’s never read a book in her life. Not the thief.',
    initials: 'MP',
  },
  {
    id: 'teddy',
    name: 'Teddy',
    role: 'The doorman',
    alibi: 'Was in the lobby, watching the door. He’s the one who saw the paper bag.',
    wrong: 'Teddy shakes his head sadly. “Thirty years at this door and I’ve never taken a thing. Not even a pen.”',
    initials: 'T',
  },
  {
    id: 'agatha',
    name: 'Agatha',
    role: 'The building cat',
    alibi: 'Sitting on the birthday cards in 7A. Has not moved. Will not move.',
    wrong: 'Agatha blinks slowly. Cats can’t read, can’t wrap presents and are not your family. Probably.',
    initials: '🐈',
  },
  {
    id: 'george',
    name: 'George',
    role: 'Your cousin, staying in 4C',
    alibi: 'Claims he was “just out for a walk”. At midnight. In December.',
    wrong: '',
    initials: 'G',
  },
];
