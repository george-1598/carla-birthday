import { useEffect, useMemo, useRef, useState } from 'react';
import type { EpisodeProps } from '../App';
import { photoUrl } from '../lib/api';
import Done from './Done';

const N = 3;
const EMPTY = N * N - 1;
/** The "Give up" button appears after this many moves or this long, whichever comes first. */
const GIVE_UP_AFTER = 200;
const GIVE_UP_AFTER_MS = 120_000;

function shuffled(): number[] {
  const tiles = [...Array(N * N).keys()];
  let empty = EMPTY;
  let last = -1;
  for (let i = 0; i < 90; i++) {
    const moves = neighbours(empty).filter((m) => m !== last);
    const pick = moves[Math.floor(Math.random() * moves.length)];
    [tiles[empty], tiles[pick]] = [tiles[pick], tiles[empty]];
    last = empty;
    empty = pick;
  }
  return isSolved(tiles) ? shuffled() : tiles;
}
function neighbours(i: number) {
  const r = Math.floor(i / N), c = i % N;
  return [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([y, x]) => y >= 0 && y < N && x >= 0 && x < N).map(([y, x]) => y * N + x);
}
const isSolved = (t: number[]) => t.every((v, i) => v === i);

export default function SlidePuzzle({ solved, submit, onDone, state }: EpisodeProps) {
  const img = photoUrl(state.photos.puzzle);
  const [tiles, setTiles] = useState<number[]>(() => (solved ? [...Array(N * N).keys()] : shuffled()));
  const [moves, setMoves] = useState(0);
  const [flipped, setFlipped] = useState(solved);
  const complete = solved || isSolved(tiles);
  const [timeUp, setTimeUp] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setTimeUp(true), GIVE_UP_AFTER_MS);
    return () => clearTimeout(t);
  }, []);
  const sent = useRef(false);

  useEffect(() => {
    if (!complete || solved || sent.current) return;
    sent.current = true;
    submit('solved');
    setTimeout(() => setFlipped(true), 1200);
  }, [complete, solved, submit]);

  const tap = (pos: number) => {
    if (complete) return;
    const empty = tiles.indexOf(EMPTY);
    if (!neighbours(empty).includes(pos)) return;
    const next = [...tiles];
    [next[empty], next[pos]] = [next[pos], next[empty]];
    setTiles(next);
    setMoves((m) => m + 1);
  };

  const bg = useMemo(() => (img ? `url("${img}")` : undefined), [img]);

  return (
    <div className="ep-content">
      <p className="narration">
        Under the door of the guest flat, the super found a photograph, torn into nine pieces. One piece is missing. Slide the
        others back into place: whoever kept this photo knows you <em>very</em> well.
      </p>

      <div className={`photo-card ${flipped ? 'flipped' : ''}`}>
        <div className="photo-front">
          <div className={`slide ${complete ? 'complete' : ''}`} style={{ ['--n' as string]: N }}>
            {tiles.map((t, pos) => {
              const show = t !== EMPTY || complete;
              return (
                <button
                  key={t}
                  className={`tile ${show ? '' : 'empty'} ${img ? '' : 'no-img'}`}
                  style={{
                    gridRow: Math.floor(pos / N) + 1,
                    gridColumn: (pos % N) + 1,
                    backgroundImage: show ? bg : undefined,
                    backgroundPosition: `${((t % N) / (N - 1)) * 100}% ${(Math.floor(t / N) / (N - 1)) * 100}%`,
                  }}
                  onClick={() => tap(pos)}
                  aria-label={`Piece ${t + 1}`}
                >
                  {!img && show && <span>{t + 1}</span>}
                </button>
              );
            })}
          </div>
        </div>
        <div className="photo-back" onClick={() => setFlipped(false)}>
          <p className="pencil">family album, 2021</p>
          <p className="pencil-sub">(written on the back, in pencil)</p>
        </div>
      </div>
      {flipped && <button className="link center-link" onClick={() => setFlipped(false)}>Turn the photo over</button>}
      {complete && !flipped && <button className="link center-link" onClick={() => setFlipped(true)}>Look at the back</button>}

      {!complete && (
        <div className="cta-bar">
          <p className="moves">{moves} moves</p>
          {(timeUp || moves >= GIVE_UP_AFTER) && (
            <button className="btn give-up fade-in" onClick={() => setTiles([...Array(N * N).keys()])}>
              Give up (show me the photo)
            </button>
          )}
        </div>
      )}
      {solved && flipped && <Done onDone={onDone} text="Exhibit C pinned. Someone kept a photo of you from the family album. Time to line up the suspects." />}
    </div>
  );
}
