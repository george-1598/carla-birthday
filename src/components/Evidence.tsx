import type { CaseState } from '../lib/api';
import { CLUE_ICONS, CLUE_IDS } from '../story';
import { useT } from '../i18n';

/** The cork board: everything Carla has found so far. */
export default function Evidence({ state }: { state: CaseState }) {
  const t = useT();
  const s = state.solved;
  const items: { id: string; icon: string; name: string; note: string }[] = [];
  if (s.includes('search')) CLUE_IDS.forEach((c) => items.push({ id: c, icon: CLUE_ICONS[c], ...t.clues[c] }));
  if (s.includes('cipher')) items.push({ id: 'decoded', icon: '🔓', name: t.decodedPage, note: t.cipherPlain });
  if (s.includes('photo')) items.push({ id: 'photo', icon: '🖼️', name: t.exhibitC, note: t.exhibitCNote });
  if (s.includes('accuse')) items.push({ id: 'thief', icon: '🕵️', name: t.theThief, note: t.theThiefNote });

  return (
    <section className="board">
      <h2 className="board-title">{t.evidenceBoard}</h2>
      {items.length === 0 ? (
        <p className="board-empty">{t.boardEmpty}</p>
      ) : (
        <ul className="pins">
          {items.map((it, i) => (
            <li key={it.id} className="pin" style={{ rotate: `${((i * 37) % 7) - 3}deg` }}>
              <span className="pin-icon">{it.icon}</span>
              <strong>{it.name}</strong>
              <span>{it.note}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
