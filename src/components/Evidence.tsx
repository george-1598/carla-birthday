import type { CaseState } from '../lib/api';
import { CIPHER_PLAIN, CLUES, type ClueId } from '../story';

/** The cork board: everything Carla has found so far. */
export default function Evidence({ state }: { state: CaseState }) {
  const s = state.solved;
  const items: { icon: string; name: string; note: string }[] = [];
  if (s.includes('search')) (['page', 'bookmark', 'ribbon'] as ClueId[]).forEach((c) => items.push(CLUES[c]));
  if (s.includes('cipher')) items.push({ icon: '🔓', name: 'Decoded page', note: `“${CIPHER_PLAIN}”` });
  if (s.includes('photo')) items.push({ icon: '🖼️', name: 'Exhibit C', note: 'On the back, in pencil: “my favourite cousin ♥”' });
  if (s.includes('accuse')) items.push({ icon: '🕵️', name: 'The thief', note: 'George. Of course it was George.' });

  return (
    <section className="board">
      <h2 className="board-title">Evidence board</h2>
      {items.length === 0 ? (
        <p className="board-empty">Nothing pinned yet. Go search the building.</p>
      ) : (
        <ul className="pins">
          {items.map((it, i) => (
            <li key={it.name} className="pin" style={{ rotate: `${((i * 37) % 7) - 3}deg` }}>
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
