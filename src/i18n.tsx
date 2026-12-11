import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type Lang = 'en' | 'ro' | 'fr' | 'it';
export const LANGS: { id: Lang; label: string; name: string }[] = [
  { id: 'en', label: 'EN', name: 'English' },
  { id: 'ro', label: 'RO', name: 'Română' },
  { id: 'fr', label: 'FR', name: 'Français' },
  { id: 'it', label: 'IT', name: 'Italiano' },
];

/** A sentence with one emphasised part in the middle: [before, emphasised, after]. */
type Rich = [string, string, string];

interface UnitText { label?: string; resident: string; text: string }
interface SuspectText { name: string; role: string; alibi: string; wrong: string }

export interface Strings {
  // shell
  lineDead: string;
  tryAgain: string;
  opening: string;
  privateInvestigation: string;
  sealed: string;
  allEpisodes: string;
  episode: (n: number) => string;
  seasonFinale: string;
  confession: string;
  backToEpisodes: string;
  solved: string;
  // cold open
  coldLines: (name: string) => string[];
  onAir: string;
  season: (name: string) => string;
  startRecording: string;
  tapToSkip: string;
  // hub
  seasonPodcast: (name: string) => string;
  caseClosed: string;
  openConfession: string;
  solvePrevious: string;
  replayIntro: string;
  startOver: string;
  startOverTitle: string;
  startOverText: string;
  startOverYes: string;
  keepProgress: string;
  // evidence board
  evidenceBoard: string;
  boardEmpty: string;
  decodedPage: string;
  exhibitC: string;
  exhibitCNote: string;
  theThief: string;
  theThiefNote: string;
  // episodes
  episodes: { title: string; teaser: string }[];
  // episode 1
  buildingIntro: Rich;
  units: Record<string, UnitText>;
  clues: Record<'page' | 'bookmark' | 'ribbon', { name: string; note: string }>;
  threeCluesFound: string;
  wrapEpisode: string;
  buildingDone: string;
  pinned: string;
  backToBuilding: string;
  // episode 2
  cipherIntro: Rich;
  cipherPlain: string;
  wheelNote: string;
  shiftBack: string;
  shiftForward: string;
  shift: (n: number) => string;
  pageMakesSense: string;
  nope: string;
  needHint: string;
  hint: string;
  cipherDone: (plain: string) => string;
  // episode 3
  puzzleIntro: Rich;
  pencil: string;
  pencilSub: string;
  turnOver: string;
  lookBack: string;
  moves: (n: number) => string;
  giveUp: string;
  puzzleDone: string;
  piece: (n: number) => string;
  // episode 4
  suspectsIntro: string;
  suspects: Record<string, SuspectText>;
  alibi: string;
  lookAgain: string;
  hearConfession: string;
  aboutToSay: string;
  theThiefIs: (name: string) => string;
  noTakingBack: string;
  accuse: (name: string) => string;
  waitThink: string;
  // finale
  recovered: string;
  exhibitD: string;
  giftVoucher: string;
  admit: string;
  exhibitE: string;
  marathon: string;
  starring: string;
  newestHost: string;
  alsoFeaturing: string;
  happyBirthday: (name: string) => string;
}

const en: Strings = {
  lineDead: 'The line to the building went dead.',
  tryAgain: 'Try again',
  opening: 'Opening the case file…',
  privateInvestigation: 'Private investigation',
  sealed: 'This case file is sealed. If you were sent a link, open it again from the message.',
  allEpisodes: '← All episodes',
  episode: (n) => `Episode ${n}`,
  seasonFinale: 'Season finale',
  confession: 'The Confession',
  backToEpisodes: 'Back to the episodes',
  solved: 'Solved',
  coldLines: (name) => [
    'New York. The night before December 11th.',
    'In a grand old building on the Upper West Side, something has gone missing.',
    'A birthday present. Taken from the mailroom.',
    'The residents have started a podcast to crack the case. They need a new host.',
    `${name}, this one’s yours.`,
  ],
  onAir: '● On air',
  season: (name) => `Season ${name}`,
  startRecording: 'Start recording 🎙️',
  tapToSkip: 'tap to skip',
  seasonPodcast: (name) => `Season ${name} · a true-crime podcast`,
  caseClosed: 'Case closed',
  openConfession: 'Open the confession →',
  solvePrevious: 'Solve the previous episode to unlock.',
  replayIntro: 'Replay the cold open',
  startOver: 'Start over',
  startOverTitle: 'Reopen the case from the beginning?',
  startOverText: 'Every solved episode and every pinned clue will be wiped. The building forgets you were ever here.',
  startOverYes: 'Yes, start over',
  keepProgress: 'Keep my progress',
  evidenceBoard: 'Evidence board',
  boardEmpty: 'Nothing pinned yet. Go search the building.',
  decodedPage: 'Decoded page',
  exhibitC: 'Exhibit C',
  exhibitCNote: 'On the back, in pencil: “family album”',
  theThief: 'The thief',
  theThiefNote: 'George. Of course it was George.',
  episodes: [
    { title: 'The Mailroom', teaser: 'A box with nothing in it. Search the building.' },
    { title: 'The Torn Page', teaser: 'Scrambled letters. A wheel. A shift.' },
    { title: 'Exhibit C', teaser: 'A photograph, torn into pieces. Put it back together.' },
    { title: 'The Usual Suspects', teaser: 'Five residents. One thief. Name them.' },
  ],
  buildingIntro: [
    'The present is gone. The building is quiet, but someone in here knows something. Tap a window to knock on a door. Find ',
    'three clues',
    '.',
  ],
  units: {
    roof: {
      label: 'Roof',
      resident: 'The roof garden',
      text: 'Wind, city lights, a frozen fern. Caught on the railing: a curl of gold gift ribbon. Somebody came up here to wrap something in a hurry.',
    },
    '7A': {
      resident: 'Agatha, the building cat',
      text: 'Agatha is sitting on a pile of birthday cards and will not move. You stare at Agatha. Agatha stares back. Agatha wins.',
    },
    '6A': {
      resident: 'Lucien Marsh, rival podcaster',
      text: 'Soundproof foam, three microphones and a whiteboard that says “HOW TO BEAT CARLA’S PODCAST”. Rude, but not a crime.',
    },
    '5B': {
      resident: 'Mrs. Pemberton, retired soprano',
      text: 'She is practising scales and offers you a slice of cake. You accept. It’s not a clue, but it is excellent cake.',
    },
    '4C': {
      resident: 'The guest flat',
      text: 'A suitcase, a phone charger and a stack of novels. On the pillow: a bookmark from a bookshop, still warm. Whoever is staying here is visiting… family?',
    },
    '3A': {
      resident: 'The super’s storage',
      text: 'Forty-three boxes of Christmas decorations, all labelled “DO NOT TOUCH”. Very festive. Not a clue.',
    },
    '2B': {
      resident: 'Teddy, the doorman (off duty)',
      text: '“Around midnight,” Teddy says, “someone tall-ish with excellent taste walked through the lobby carrying a big paper bag. Smelled like new books.”',
    },
    mail: {
      label: 'Mailroom',
      resident: 'The scene of the crime',
      text: 'Your present’s box, open and empty. Next to it, a page torn out of a book and covered in scrambled capital letters.',
    },
  },
  clues: {
    page: { name: 'Torn page', note: 'Scrambled letters. Someone wrote in code.' },
    bookmark: { name: 'Bookshop bookmark', note: 'Found in the guest flat. The thief reads.' },
    ribbon: { name: 'Gold ribbon', note: 'From the roof. Something was re-wrapped.' },
  },
  threeCluesFound: 'Three clues. That torn page is the strangest of them…',
  wrapEpisode: 'Wrap the episode',
  buildingDone: 'Three clues pinned to the board. Next: that torn page.',
  pinned: 'pinned to the evidence board',
  backToBuilding: 'Back to the building',
  cipherIntro: [
    'The page from the mailroom is covered in nonsense. But every great podcast host knows a ',
    'shift cipher',
    ' when they see one: each letter has been moved the same number of places along the alphabet. Turn the wheel until the page makes sense.',
  ],
  cipherPlain: 'THE THIEF IS FAMILY',
  wheelNote: 'top: the page · bottom: what it really says',
  shiftBack: 'Shift back',
  shiftForward: 'Shift forward',
  shift: (n) => `Shift ${n}`,
  pageMakesSense: 'The page makes sense now',
  nope: 'Hmm. That still reads like gibberish to the producers. Keep turning.',
  needHint: 'I need a hint',
  hint: 'Hint: a three-letter word appears twice. In English it’s probably “THE”.',
  cipherDone: (plain) => `“${plain}.” Someone close to you. Very close.`,
  puzzleIntro: [
    'Under the door of the guest flat, the super found a photograph, torn into nine pieces. One piece is missing. Slide the others back into place: whoever kept this photo knows you ',
    'very',
    ' well.',
  ],
  pencil: 'family album',
  pencilSub: '(written on the back, in pencil)',
  turnOver: 'Turn the photo over',
  lookBack: 'Look at the back',
  moves: (n) => (n === 1 ? '1 move' : `${n} moves`),
  giveUp: 'Give up (show me the photo)',
  puzzleDone: 'Exhibit C pinned. Someone kept a photo of you from the family album. Time to line up the suspects.',
  piece: (n) => `Piece ${n}`,
  suspectsIntro:
    'Everything is on the board. Five residents had the chance. Only one had the motive, the bookmark and the ribbon. Pick your suspect and make the accusation, live on air.',
  suspects: {
    lucien: {
      name: 'Lucien Marsh',
      role: 'Rival podcaster, 6A',
      alibi: 'Was live-streaming “Episode 212: Why Carla’s Podcast Is Overrated” all night.',
      wrong: 'Lucien gasps. “I would never steal a present. I’d steal your listeners.” He’s petty, but he’s not family.',
    },
    pemberton: {
      name: 'Mrs. Pemberton',
      role: 'Retired soprano, 5B',
      alibi: 'Hasn’t left 5B since 1997. Cake is delivered.',
      wrong: 'Mrs. Pemberton hits a high C of pure outrage. She’s never read a book in her life. Not the thief.',
    },
    teddy: {
      name: 'Teddy',
      role: 'The doorman',
      alibi: 'Was in the lobby, watching the door. He’s the one who saw the paper bag.',
      wrong: 'Teddy shakes his head sadly. “Thirty years at this door and I’ve never taken a thing. Not even a pen.”',
    },
    agatha: {
      name: 'Agatha',
      role: 'The building cat',
      alibi: 'Sitting on the birthday cards in 7A. Has not moved. Will not move.',
      wrong: 'Agatha blinks slowly. Cats can’t read, can’t wrap presents and are not your family. Probably.',
    },
    george: {
      name: 'George',
      role: 'Your cousin, staying in 4C',
      alibi: 'Claims he was “just out for a walk”. At midnight. In December.',
      wrong: '',
    },
  },
  alibi: 'Alibi:',
  lookAgain: 'Look at the board again. The page said it plainly.',
  hearConfession: 'Hear the confession',
  aboutToSay: 'You’re about to say it on air',
  theThiefIs: (name) => `“The thief is… ${name}.”`,
  noTakingBack: 'There’s no taking it back once the episode drops.',
  accuse: (name) => `Accuse ${name}`,
  waitThink: 'Wait, let me think',
  recovered: 'Recovered from the thief',
  exhibitD: 'Exhibit D',
  giftVoucher: 'Gift voucher',
  admit: 'ADMIT',
  exhibitE: 'Exhibit E · Home cinema',
  marathon: 'Marathon night',
  starring: 'Starring',
  newestHost: 'as the newest host of the podcast',
  alsoFeaturing: 'Also featuring: Teddy the doorman, Mrs. Pemberton, Lucien Marsh, Agatha the cat, and George as the thief.',
  happyBirthday: (name) => `Happy birthday, ${name} 🎂`,
};

const ro: Strings = {
  lineDead: 'Legătura cu clădirea s-a întrerupt.',
  tryAgain: 'Încearcă din nou',
  opening: 'Se deschide dosarul…',
  privateInvestigation: 'Anchetă privată',
  sealed: 'Dosarul acestui caz este sigilat. Dacă ai primit un link, deschide-l din nou din mesaj.',
  allEpisodes: '← Toate episoadele',
  episode: (n) => `Episodul ${n}`,
  seasonFinale: 'Finalul sezonului',
  confession: 'Mărturisirea',
  backToEpisodes: 'Înapoi la episoade',
  solved: 'Rezolvat',
  coldLines: (name) => [
    'New York. Noaptea dinaintea zilei de 11 decembrie.',
    'Într-o clădire veche și impunătoare din Upper West Side, ceva a dispărut.',
    'Un cadou de ziua de naștere. Luat din camera de corespondență.',
    'Locatarii au pornit un podcast ca să rezolve cazul. Au nevoie de o nouă gazdă.',
    `${name}, cazul ăsta e al tău.`,
  ],
  onAir: '● În emisie',
  season: (name) => `Sezonul ${name}`,
  startRecording: 'Începe înregistrarea 🎙️',
  tapToSkip: 'atinge ca să sari peste',
  seasonPodcast: (name) => `Sezonul ${name} · un podcast true crime`,
  caseClosed: 'Caz închis',
  openConfession: 'Deschide mărturisirea →',
  solvePrevious: 'Rezolvă episodul anterior ca să-l deblochezi.',
  replayIntro: 'Revezi introducerea',
  startOver: 'Ia-o de la capăt',
  startOverTitle: 'Redeschizi cazul de la început?',
  startOverText: 'Toate episoadele rezolvate și toate indiciile de pe panou vor fi șterse. Clădirea va uita că ai fost vreodată aici.',
  startOverYes: 'Da, de la capăt',
  keepProgress: 'Păstrează progresul',
  evidenceBoard: 'Panoul cu probe',
  boardEmpty: 'Nimic pe panou încă. Mergi să cauți prin clădire.',
  decodedPage: 'Pagina decodată',
  exhibitC: 'Proba C',
  exhibitCNote: 'Pe spate, cu creionul: „albumul de familie”',
  theThief: 'Hoțul',
  theThiefNote: 'George. Bineînțeles că George.',
  episodes: [
    { title: 'Camera de corespondență', teaser: 'O cutie goală. Caută prin clădire.' },
    { title: 'Pagina ruptă', teaser: 'Litere amestecate. O roată. O deplasare.' },
    { title: 'Proba C', teaser: 'O fotografie ruptă în bucăți. Pune-o la loc.' },
    { title: 'Suspecții de serviciu', teaser: 'Cinci locatari. Un hoț. Numește-l.' },
  ],
  buildingIntro: [
    'Cadoul a dispărut. Clădirea e liniștită, dar cineva de aici știe ceva. Atinge o fereastră ca să bați la o ușă. Găsește ',
    'trei indicii',
    '.',
  ],
  units: {
    roof: {
      label: 'Acoperiș',
      resident: 'Grădina de pe acoperiș',
      text: 'Vânt, luminile orașului, o ferigă înghețată. Agățată de balustradă: o buclă de panglică aurie pentru cadouri. Cineva a urcat aici să împacheteze ceva în grabă.',
    },
    '7A': {
      resident: 'Agatha, pisica clădirii',
      text: 'Agatha stă pe un teanc de felicitări de ziua de naștere și refuză să se miște. Te uiți la Agatha. Agatha se uită la tine. Agatha câștigă.',
    },
    '6A': {
      resident: 'Lucien Marsh, podcaster rival',
      text: 'Spumă fonoabsorbantă, trei microfoane și o tablă pe care scrie „CUM SĂ ÎNVINGI PODCASTUL CARLEI”. Nepoliticos, dar nu e o crimă.',
    },
    '5B': {
      resident: 'Doamna Pemberton, soprană pensionară',
      text: 'Își exersează gamele și îți oferă o felie de tort. Accepți. Nu e un indiciu, dar e un tort excelent.',
    },
    '4C': {
      resident: 'Apartamentul pentru oaspeți',
      text: 'O valiză, un încărcător de telefon și un teanc de romane. Pe pernă: un semn de carte de la o librărie, încă cald. Cine stă aici e în vizită… la familie?',
    },
    '3A': {
      resident: 'Depozitul administratorului',
      text: 'Patruzeci și trei de cutii cu decorațiuni de Crăciun, toate etichetate „NU ATINGEȚI”. Foarte festiv. Nu e un indiciu.',
    },
    '2B': {
      resident: 'Teddy, portarul (în timpul liber)',
      text: '„Pe la miezul nopții”, spune Teddy, „cineva destul de înalt și cu un gust excelent a trecut prin hol cu o pungă mare de hârtie. Mirosea a cărți noi.”',
    },
    mail: {
      label: 'Poștă',
      resident: 'Locul crimei',
      text: 'Cutia cadoului tău, deschisă și goală. Lângă ea, o pagină ruptă dintr-o carte, plină de majuscule amestecate.',
    },
  },
  clues: {
    page: { name: 'Pagina ruptă', note: 'Litere amestecate. Cineva a scris în cod.' },
    bookmark: { name: 'Semn de carte', note: 'Găsit în apartamentul pentru oaspeți. Hoțul citește.' },
    ribbon: { name: 'Panglică aurie', note: 'De pe acoperiș. Ceva a fost reîmpachetat.' },
  },
  threeCluesFound: 'Trei indicii. Pagina ruptă e cea mai ciudată dintre ele…',
  wrapEpisode: 'Încheie episodul',
  buildingDone: 'Trei indicii pe panou. Urmează: pagina ruptă.',
  pinned: '→ pe panoul cu probe',
  backToBuilding: 'Înapoi la clădire',
  cipherIntro: [
    'Pagina din camera de corespondență e plină de aiureli. Dar orice gazdă de podcast care se respectă recunoaște un ',
    'cifru prin deplasare',
    ': fiecare literă a fost mutată cu același număr de poziții în alfabet. Rotește roata până când pagina are sens.',
  ],
  cipherPlain: 'HOTUL ESTE DIN FAMILIE',
  wheelNote: 'sus: pagina · jos: ce scrie de fapt',
  shiftBack: 'Deplasează înapoi',
  shiftForward: 'Deplasează înainte',
  shift: (n) => `Deplasare ${n}`,
  pageMakesSense: 'Acum pagina are sens',
  nope: 'Hmm. Producătorii tot nu înțeleg nimic. Mai rotește.',
  needHint: 'Am nevoie de un indiciu',
  hint: 'Indiciu: mesajul începe cu litera H.',
  cipherDone: (plain) => `„${plain}.” Cineva apropiat. Foarte apropiat.`,
  puzzleIntro: [
    'Sub ușa apartamentului pentru oaspeți, administratorul a găsit o fotografie ruptă în nouă bucăți. O bucată lipsește. Glisează-le pe celelalte la locul lor: cine a păstrat poza asta te cunoaște ',
    'foarte',
    ' bine.',
  ],
  pencil: 'albumul de familie',
  pencilSub: '(scris pe spate, cu creionul)',
  turnOver: 'Întoarce fotografia',
  lookBack: 'Uită-te pe spate',
  moves: (n) => (n === 1 ? '1 mutare' : `${n} mutări`),
  giveUp: 'Renunț (arată-mi fotografia)',
  puzzleDone: 'Proba C e pe panou. Cineva a păstrat o poză cu tine din albumul de familie. E timpul să aliniem suspecții.',
  piece: (n) => `Bucata ${n}`,
  suspectsIntro:
    'Totul e pe panou. Cinci locatari au avut ocazia. Doar unul a avut motivul, semnul de carte și panglica. Alege-ți suspectul și fă acuzația, în direct.',
  suspects: {
    lucien: {
      name: 'Lucien Marsh',
      role: 'Podcaster rival, 6A',
      alibi: 'A transmis live toată noaptea „Episodul 212: De ce podcastul Carlei e supraevaluat”.',
      wrong: 'Lucien rămâne cu gura căscată. „N-aș fura niciodată un cadou. Ți-aș fura ascultătorii.” E meschin, dar nu e din familie.',
    },
    pemberton: {
      name: 'Doamna Pemberton',
      role: 'Soprană pensionară, 5B',
      alibi: 'Nu a mai ieșit din 5B din 1997. Tortul i se livrează la ușă.',
      wrong: 'Doamna Pemberton scoate un do de sus de pură indignare. N-a citit nicio carte în viața ei. Nu ea e hoțul.',
    },
    teddy: {
      name: 'Teddy',
      role: 'Portarul',
      alibi: 'Era în hol, cu ochii pe ușă. El e cel care a văzut punga de hârtie.',
      wrong: 'Teddy clatină trist din cap. „Treizeci de ani la ușa asta și n-am luat niciodată nimic. Nici măcar un pix.”',
    },
    agatha: {
      name: 'Agatha',
      role: 'Pisica clădirii',
      alibi: 'Stă pe felicitările din 7A. Nu s-a mișcat. Nu se va mișca.',
      wrong: 'Agatha clipește încet. Pisicile nu știu să citească, nu știu să împacheteze cadouri și nu fac parte din familia ta. Probabil.',
    },
    george: {
      name: 'George',
      role: 'Vărul tău, cazat în 4C',
      alibi: 'Susține că „doar a ieșit la o plimbare”. La miezul nopții. În decembrie.',
      wrong: '',
    },
  },
  alibi: 'Alibi:',
  lookAgain: 'Mai uită-te o dată pe panou. Pagina a spus-o clar.',
  hearConfession: 'Ascultă mărturisirea',
  aboutToSay: 'Urmează să o spui în direct',
  theThiefIs: (name) => `„Hoțul este… ${name}.”`,
  noTakingBack: 'Nu mai poți retrage nimic după ce apare episodul.',
  accuse: (name) => `Acuzație: ${name}`,
  waitThink: 'Stai, să mă gândesc',
  recovered: 'Recuperat de la hoț',
  exhibitD: 'Proba D',
  giftVoucher: 'Voucher cadou',
  admit: 'INTRARE',
  exhibitE: 'Proba E · Cinema acasă',
  marathon: 'Noapte de maraton',
  starring: 'În rolul principal',
  newestHost: 'ca noua gazdă a podcastului',
  alsoFeaturing: 'Au mai jucat: Teddy portarul, doamna Pemberton, Lucien Marsh, pisica Agatha și George în rolul hoțului.',
  happyBirthday: (name) => `La mulți ani, ${name} 🎂`,
};

const fr: Strings = {
  lineDead: 'La ligne avec l’immeuble est coupée.',
  tryAgain: 'Réessayer',
  opening: 'Ouverture du dossier…',
  privateInvestigation: 'Enquête privée',
  sealed: 'Ce dossier est scellé. Si tu as reçu un lien, ouvre-le à nouveau depuis le message.',
  allEpisodes: '← Tous les épisodes',
  episode: (n) => `Épisode ${n}`,
  seasonFinale: 'Final de saison',
  confession: 'Les aveux',
  backToEpisodes: 'Retour aux épisodes',
  solved: 'Résolu',
  coldLines: (name) => [
    'New York. La nuit précédant le 11 décembre.',
    'Dans un vieil immeuble majestueux de l’Upper West Side, quelque chose a disparu.',
    'Un cadeau d’anniversaire. Volé dans la salle du courrier.',
    'Les résidents ont lancé un podcast pour résoudre l’affaire. Il leur faut une nouvelle animatrice.',
    `${name}, cette affaire est pour toi.`,
  ],
  onAir: '● À l’antenne',
  season: (name) => `Saison ${name}`,
  startRecording: 'Lancer l’enregistrement 🎙️',
  tapToSkip: 'touche pour passer',
  seasonPodcast: (name) => `Saison ${name} · un podcast true crime`,
  caseClosed: 'Affaire classée',
  openConfession: 'Ouvrir les aveux →',
  solvePrevious: 'Résous l’épisode précédent pour le débloquer.',
  replayIntro: 'Revoir l’introduction',
  startOver: 'Recommencer',
  startOverTitle: 'Rouvrir l’affaire depuis le début ?',
  startOverText: 'Tous les épisodes résolus et tous les indices épinglés seront effacés. L’immeuble oubliera que tu es venue.',
  startOverYes: 'Oui, recommencer',
  keepProgress: 'Garder ma progression',
  evidenceBoard: 'Tableau des indices',
  boardEmpty: 'Rien d’épinglé pour l’instant. Va fouiller l’immeuble.',
  decodedPage: 'Page décodée',
  exhibitC: 'Pièce C',
  exhibitCNote: 'Au dos, au crayon : « album de famille »',
  theThief: 'Le voleur',
  theThiefNote: 'George. Évidemment, c’était George.',
  episodes: [
    { title: 'La salle du courrier', teaser: 'Une boîte vide. Fouille l’immeuble.' },
    { title: 'La page déchirée', teaser: 'Des lettres en désordre. Une roue. Un décalage.' },
    { title: 'Pièce C', teaser: 'Une photo déchirée en morceaux. Reconstitue-la.' },
    { title: 'Les suspects habituels', teaser: 'Cinq résidents. Un voleur. Démasque-le.' },
  ],
  buildingIntro: [
    'Le cadeau a disparu. L’immeuble est calme, mais quelqu’un ici sait quelque chose. Touche une fenêtre pour frapper à une porte. Trouve ',
    'trois indices',
    '.',
  ],
  units: {
    roof: {
      label: 'Toit',
      resident: 'Le jardin sur le toit',
      text: 'Du vent, les lumières de la ville, une fougère gelée. Accroché à la rambarde : un bout de ruban doré pour cadeaux. Quelqu’un est monté ici emballer quelque chose à la hâte.',
    },
    '7A': {
      resident: 'Agatha, la chatte de l’immeuble',
      text: 'Agatha est assise sur une pile de cartes d’anniversaire et refuse de bouger. Tu fixes Agatha. Agatha te fixe. Agatha gagne.',
    },
    '6A': {
      resident: 'Lucien Marsh, podcasteur rival',
      text: 'De la mousse insonorisante, trois micros et un tableau blanc où l’on lit « COMMENT BATTRE LE PODCAST DE CARLA ». Impoli, mais pas un crime.',
    },
    '5B': {
      resident: 'Mme Pemberton, soprano à la retraite',
      text: 'Elle fait ses gammes et t’offre une part de gâteau. Tu acceptes. Ce n’est pas un indice, mais c’est un excellent gâteau.',
    },
    '4C': {
      resident: 'L’appartement des invités',
      text: 'Une valise, un chargeur de téléphone et une pile de romans. Sur l’oreiller : un marque-page d’une librairie, encore tiède. La personne qui loge ici rend visite… à de la famille ?',
    },
    '3A': {
      resident: 'Le débarras du gardien',
      text: 'Quarante-trois cartons de décorations de Noël, tous étiquetés « NE PAS TOUCHER ». Très festif. Pas un indice.',
    },
    '2B': {
      resident: 'Teddy, le portier (en repos)',
      text: '« Vers minuit, raconte Teddy, quelqu’un d’assez grand, avec un goût excellent, a traversé le hall avec un grand sac en papier. Ça sentait les livres neufs. »',
    },
    mail: {
      label: 'Courrier',
      resident: 'La scène du crime',
      text: 'La boîte de ton cadeau, ouverte et vide. À côté, une page arrachée à un livre, couverte de majuscules en désordre.',
    },
  },
  clues: {
    page: { name: 'Page déchirée', note: 'Des lettres en désordre. Quelqu’un a écrit en code.' },
    bookmark: { name: 'Marque-page de librairie', note: 'Trouvé dans l’appartement des invités. Le voleur lit.' },
    ribbon: { name: 'Ruban doré', note: 'Sur le toit. Quelque chose a été remballé.' },
  },
  threeCluesFound: 'Trois indices. Cette page déchirée est la plus étrange de toutes…',
  wrapEpisode: 'Boucler l’épisode',
  buildingDone: 'Trois indices épinglés au tableau. Prochaine étape : cette page déchirée.',
  pinned: '→ au tableau des indices',
  backToBuilding: 'Retour à l’immeuble',
  cipherIntro: [
    'La page de la salle du courrier est couverte de charabia. Mais toute bonne animatrice de podcast reconnaît un ',
    'chiffre par décalage',
    ' au premier coup d’œil : chaque lettre a été décalée du même nombre de places dans l’alphabet. Tourne la roue jusqu’à ce que la page ait un sens.',
  ],
  cipherPlain: 'LE VOLEUR EST DE LA FAMILLE',
  wheelNote: 'en haut : la page · en bas : ce qu’elle dit vraiment',
  shiftBack: 'Décaler en arrière',
  shiftForward: 'Décaler en avant',
  shift: (n) => `Décalage ${n}`,
  pageMakesSense: 'La page a un sens maintenant',
  nope: 'Hmm. Pour les producteurs, c’est toujours du charabia. Continue de tourner.',
  needHint: 'J’ai besoin d’un indice',
  hint: 'Indice : le message commence par « LE ».',
  cipherDone: (plain) => `« ${plain}. » Quelqu’un de proche. Très proche.`,
  puzzleIntro: [
    'Sous la porte de l’appartement des invités, le gardien a trouvé une photo déchirée en neuf morceaux. Il en manque un. Fais glisser les autres à leur place : la personne qui a gardé cette photo te connaît ',
    'très',
    ' bien.',
  ],
  pencil: 'album de famille',
  pencilSub: '(écrit au dos, au crayon)',
  turnOver: 'Retourner la photo',
  lookBack: 'Regarder au dos',
  moves: (n) => (n === 1 ? '1 coup' : `${n} coups`),
  giveUp: 'J’abandonne (montre-moi la photo)',
  puzzleDone: 'Pièce C épinglée. Quelqu’un a gardé une photo de toi de l’album de famille. Place aux suspects.',
  piece: (n) => `Morceau ${n}`,
  suspectsIntro:
    'Tout est au tableau. Cinq résidents en ont eu l’occasion. Un seul avait le mobile, le marque-page et le ruban. Choisis ton suspect et lance l’accusation, en direct.',
  suspects: {
    lucien: {
      name: 'Lucien Marsh',
      role: 'Podcasteur rival, 6A',
      alibi: 'A passé la nuit en direct : « Épisode 212 : pourquoi le podcast de Carla est surcoté ».',
      wrong: 'Lucien s’étrangle. « Je ne volerais jamais un cadeau. Je volerais tes auditeurs. » Il est mesquin, mais il n’est pas de la famille.',
    },
    pemberton: {
      name: 'Mme Pemberton',
      role: 'Soprano à la retraite, 5B',
      alibi: 'N’a pas quitté le 5B depuis 1997. On lui livre ses gâteaux.',
      wrong: 'Mme Pemberton lance un contre-ut de pure indignation. Elle n’a jamais lu un livre de sa vie. Ce n’est pas elle.',
    },
    teddy: {
      name: 'Teddy',
      role: 'Le portier',
      alibi: 'Était dans le hall, à surveiller la porte. C’est lui qui a vu le sac en papier.',
      wrong: 'Teddy secoue tristement la tête. « Trente ans à cette porte et je n’ai jamais rien pris. Pas même un stylo. »',
    },
    agatha: {
      name: 'Agatha',
      role: 'La chatte de l’immeuble',
      alibi: 'Assise sur les cartes d’anniversaire au 7A. N’a pas bougé. Ne bougera pas.',
      wrong: 'Agatha cligne lentement des yeux. Les chats ne savent pas lire, ne savent pas emballer de cadeaux et ne font pas partie de ta famille. Probablement.',
    },
    george: {
      name: 'George',
      role: 'Ton cousin, qui loge au 4C',
      alibi: 'Prétend qu’il était « juste sorti se promener ». À minuit. En décembre.',
      wrong: '',
    },
  },
  alibi: 'Alibi :',
  lookAgain: 'Regarde encore le tableau. La page l’a dit clairement.',
  hearConfession: 'Écouter les aveux',
  aboutToSay: 'Tu vas le dire à l’antenne',
  theThiefIs: (name) => `« Le voleur, c’est… ${name}. »`,
  noTakingBack: 'Impossible de revenir en arrière une fois l’épisode diffusé.',
  accuse: (name) => `Accuser ${name}`,
  waitThink: 'Attends, laisse-moi réfléchir',
  recovered: 'Récupéré chez le voleur',
  exhibitD: 'Pièce D',
  giftVoucher: 'Bon cadeau',
  admit: 'ENTRÉE',
  exhibitE: 'Pièce E · Cinéma maison',
  marathon: 'Soirée marathon',
  starring: 'En vedette',
  newestHost: 'dans le rôle de la nouvelle animatrice du podcast',
  alsoFeaturing: 'Avec également : Teddy le portier, Mme Pemberton, Lucien Marsh, Agatha la chatte, et George dans le rôle du voleur.',
  happyBirthday: (name) => `Joyeux anniversaire, ${name} 🎂`,
};

const it: Strings = {
  lineDead: 'La linea con il palazzo è caduta.',
  tryAgain: 'Riprova',
  opening: 'Apertura del fascicolo…',
  privateInvestigation: 'Indagine privata',
  sealed: 'Questo fascicolo è sigillato. Se hai ricevuto un link, aprilo di nuovo dal messaggio.',
  allEpisodes: '← Tutti gli episodi',
  episode: (n) => `Episodio ${n}`,
  seasonFinale: 'Finale di stagione',
  confession: 'La confessione',
  backToEpisodes: 'Torna agli episodi',
  solved: 'Risolto',
  coldLines: (name) => [
    'New York. La notte prima dell’11 dicembre.',
    'In un vecchio, grandioso palazzo dell’Upper West Side, è sparito qualcosa.',
    'Un regalo di compleanno. Preso dalla sala della posta.',
    'I residenti hanno avviato un podcast per risolvere il caso. Serve una nuova conduttrice.',
    `${name}, questo caso è tuo.`,
  ],
  onAir: '● In onda',
  season: (name) => `Stagione ${name}`,
  startRecording: 'Inizia a registrare 🎙️',
  tapToSkip: 'tocca per saltare',
  seasonPodcast: (name) => `Stagione ${name} · un podcast true crime`,
  caseClosed: 'Caso chiuso',
  openConfession: 'Apri la confessione →',
  solvePrevious: 'Risolvi l’episodio precedente per sbloccarlo.',
  replayIntro: 'Rivedi l’introduzione',
  startOver: 'Ricomincia',
  startOverTitle: 'Riaprire il caso dall’inizio?',
  startOverText: 'Tutti gli episodi risolti e tutti gli indizi in bacheca verranno cancellati. Il palazzo dimenticherà che sei mai stata qui.',
  startOverYes: 'Sì, ricomincia',
  keepProgress: 'Mantieni i progressi',
  evidenceBoard: 'Bacheca delle prove',
  boardEmpty: 'Ancora niente in bacheca. Vai a perlustrare il palazzo.',
  decodedPage: 'Pagina decifrata',
  exhibitC: 'Reperto C',
  exhibitCNote: 'Sul retro, a matita: «album di famiglia»',
  theThief: 'Il ladro',
  theThiefNote: 'George. Ovviamente era George.',
  episodes: [
    { title: 'La sala della posta', teaser: 'Una scatola vuota. Perlustra il palazzo.' },
    { title: 'La pagina strappata', teaser: 'Lettere confuse. Una ruota. Uno spostamento.' },
    { title: 'Reperto C', teaser: 'Una fotografia strappata in pezzi. Rimettila insieme.' },
    { title: 'I soliti sospetti', teaser: 'Cinque residenti. Un ladro. Smascheralo.' },
  ],
  buildingIntro: [
    'Il regalo è sparito. Il palazzo è silenzioso, ma qualcuno qui sa qualcosa. Tocca una finestra per bussare a una porta. Trova ',
    'tre indizi',
    '.',
  ],
  units: {
    roof: {
      label: 'Tetto',
      resident: 'Il giardino sul tetto',
      text: 'Vento, le luci della città, una felce congelata. Impigliato alla ringhiera: un ricciolo di nastro dorato da regalo. Qualcuno è salito quassù a incartare qualcosa in fretta.',
    },
    '7A': {
      resident: 'Agatha, la gatta del palazzo',
      text: 'Agatha è seduta su una pila di biglietti di compleanno e non ha intenzione di muoversi. Tu fissi Agatha. Agatha fissa te. Vince Agatha.',
    },
    '6A': {
      resident: 'Lucien Marsh, podcaster rivale',
      text: 'Pannelli fonoassorbenti, tre microfoni e una lavagna con scritto «COME BATTERE IL PODCAST DI CARLA». Maleducato, ma non è un reato.',
    },
    '5B': {
      resident: 'La signora Pemberton, soprano in pensione',
      text: 'Sta facendo i vocalizzi e ti offre una fetta di torta. Accetti. Non è un indizio, ma è una torta eccellente.',
    },
    '4C': {
      resident: 'L’appartamento degli ospiti',
      text: 'Una valigia, un caricabatterie e una pila di romanzi. Sul cuscino: un segnalibro di una libreria, ancora tiepido. Chi alloggia qui è in visita… dalla famiglia?',
    },
    '3A': {
      resident: 'Il magazzino del custode',
      text: 'Quarantatré scatoloni di decorazioni natalizie, tutti etichettati «NON TOCCARE». Molto festoso. Non è un indizio.',
    },
    '2B': {
      resident: 'Teddy, il portiere (fuori servizio)',
      text: '«Verso mezzanotte», racconta Teddy, «qualcuno piuttosto alto e con un gusto eccellente è passato nell’atrio con un grosso sacchetto di carta. Profumava di libri nuovi.»',
    },
    mail: {
      label: 'Posta',
      resident: 'La scena del crimine',
      text: 'La scatola del tuo regalo, aperta e vuota. Accanto, una pagina strappata da un libro, coperta di lettere maiuscole senza senso.',
    },
  },
  clues: {
    page: { name: 'Pagina strappata', note: 'Lettere senza senso. Qualcuno ha scritto in codice.' },
    bookmark: { name: 'Segnalibro di libreria', note: 'Trovato nell’appartamento degli ospiti. Il ladro legge.' },
    ribbon: { name: 'Nastro dorato', note: 'Dal tetto. Qualcosa è stato incartato di nuovo.' },
  },
  threeCluesFound: 'Tre indizi. Quella pagina strappata è la più strana di tutte…',
  wrapEpisode: 'Chiudi l’episodio',
  buildingDone: 'Tre indizi in bacheca. Prossima tappa: quella pagina strappata.',
  pinned: '→ in bacheca',
  backToBuilding: 'Torna al palazzo',
  cipherIntro: [
    'La pagina della sala della posta è piena di parole senza senso. Ma ogni brava conduttrice di podcast riconosce un ',
    'cifrario a scorrimento',
    ' quando ne vede uno: ogni lettera è stata spostata dello stesso numero di posizioni nell’alfabeto. Gira la ruota finché la pagina non ha senso.',
  ],
  cipherPlain: 'IL LADRO FA PARTE DELLA FAMIGLIA',
  wheelNote: 'sopra: la pagina · sotto: cosa dice davvero',
  shiftBack: 'Sposta indietro',
  shiftForward: 'Sposta avanti',
  shift: (n) => `Spostamento ${n}`,
  pageMakesSense: 'Ora la pagina ha senso',
  nope: 'Mmm. Per i produttori è ancora incomprensibile. Continua a girare.',
  needHint: 'Mi serve un indizio',
  hint: 'Indizio: il messaggio comincia con «IL».',
  cipherDone: (plain) => `«${plain}.» Qualcuno vicino a te. Molto vicino.`,
  puzzleIntro: [
    'Sotto la porta dell’appartamento degli ospiti, il custode ha trovato una foto strappata in nove pezzi. Ne manca uno. Fai scorrere gli altri al loro posto: chi ha conservato questa foto ti conosce ',
    'molto',
    ' bene.',
  ],
  pencil: 'album di famiglia',
  pencilSub: '(scritto sul retro, a matita)',
  turnOver: 'Gira la foto',
  lookBack: 'Guarda il retro',
  moves: (n) => (n === 1 ? '1 mossa' : `${n} mosse`),
  giveUp: 'Mi arrendo (mostrami la foto)',
  puzzleDone: 'Reperto C in bacheca. Qualcuno ha conservato una tua foto dall’album di famiglia. È ora di schierare i sospettati.',
  piece: (n) => `Pezzo ${n}`,
  suspectsIntro:
    'È tutto in bacheca. Cinque residenti ne hanno avuto l’occasione. Solo uno aveva il movente, il segnalibro e il nastro. Scegli il tuo sospettato e lancia l’accusa, in diretta.',
  suspects: {
    lucien: {
      name: 'Lucien Marsh',
      role: 'Podcaster rivale, 6A',
      alibi: 'Ha trasmesso in diretta tutta la notte «Episodio 212: perché il podcast di Carla è sopravvalutato».',
      wrong: 'Lucien sussulta. «Non ruberei mai un regalo. Ti ruberei gli ascoltatori.» È meschino, ma non è di famiglia.',
    },
    pemberton: {
      name: 'La signora Pemberton',
      role: 'Soprano in pensione, 5B',
      alibi: 'Non esce dal 5B dal 1997. Le torte gliele consegnano a domicilio.',
      wrong: 'La signora Pemberton lancia un do di petto di pura indignazione. Non ha mai letto un libro in vita sua. Non è lei.',
    },
    teddy: {
      name: 'Teddy',
      role: 'Il portiere',
      alibi: 'Era nell’atrio a sorvegliare la porta. È lui che ha visto il sacchetto di carta.',
      wrong: 'Teddy scuote tristemente la testa. «Trent’anni a questa porta e non ho mai preso niente. Neanche una penna.»',
    },
    agatha: {
      name: 'Agatha',
      role: 'La gatta del palazzo',
      alibi: 'Seduta sui biglietti di compleanno nel 7A. Non si è mossa. Non si muoverà.',
      wrong: 'Agatha sbatte lentamente le palpebre. I gatti non sanno leggere, non sanno incartare regali e non fanno parte della tua famiglia. Probabilmente.',
    },
    george: {
      name: 'George',
      role: 'Tuo cugino, ospite nel 4C',
      alibi: 'Sostiene di essere «solo uscito a fare due passi». A mezzanotte. A dicembre.',
      wrong: '',
    },
  },
  alibi: 'Alibi:',
  lookAgain: 'Guarda di nuovo la bacheca. La pagina lo diceva chiaramente.',
  hearConfession: 'Ascolta la confessione',
  aboutToSay: 'Stai per dirlo in diretta',
  theThiefIs: (name) => `«Il ladro è… ${name}.»`,
  noTakingBack: 'Non si torna indietro una volta uscito l’episodio.',
  accuse: (name) => `Accusa ${name}`,
  waitThink: 'Aspetta, fammi pensare',
  recovered: 'Recuperato dal ladro',
  exhibitD: 'Reperto D',
  giftVoucher: 'Buono regalo',
  admit: 'INGRESSO',
  exhibitE: 'Reperto E · Cinema in casa',
  marathon: 'Serata maratona',
  starring: 'Protagonista',
  newestHost: 'nel ruolo della nuova conduttrice del podcast',
  alsoFeaturing: 'Hanno partecipato: Teddy il portiere, la signora Pemberton, Lucien Marsh, la gatta Agatha e George nel ruolo del ladro.',
  happyBirthday: (name) => `Buon compleanno, ${name} 🎂`,
};

export const STRINGS: Record<Lang, Strings> = { en, ro, fr, it };

const LangContext = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({ lang: 'en', setLang: () => {} });

function savedLang(): Lang {
  const saved = localStorage.getItem('omitb-lang');
  return LANGS.some((l) => l.id === saved) ? (saved as Lang) : 'en';
}

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(savedLang);
  const setLang = (l: Lang) => {
    localStorage.setItem('omitb-lang', l);
    setLangState(l);
  };
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  return <LangContext.Provider value={{ lang, setLang }}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);
export const useT = () => STRINGS[useContext(LangContext).lang];

/** EN · RO · FR · IT, pinned to the top corner of every screen. */
export function LangSwitch() {
  const { lang, setLang } = useLang();
  return (
    <div className="lang-switch" role="group" aria-label="Language">
      {LANGS.map((l) => (
        <button key={l.id} className={l.id === lang ? 'on' : ''} aria-pressed={l.id === lang} title={l.name} onClick={() => setLang(l.id)}>
          {l.label}
        </button>
      ))}
    </div>
  );
}
