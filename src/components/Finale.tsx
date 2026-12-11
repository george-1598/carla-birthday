import { useEffect, useState } from 'react';
import { photoUrl, type CaseState } from '../lib/api';
import Confetti from './Confetti';

interface Props {
  state: CaseState;
  onBack: () => void;
}

export default function Finale({ state, onBack }: Props) {
  const f = state.finale!;
  const [chars, setChars] = useState(0);
  const typedAll = chars >= f.letter.length;
  const v = f.voucher;
  const credits = (state.photos.credits ?? []).map((c) => (typeof c === 'string' ? { src: photoUrl(c), caption: '' } : { src: photoUrl(c.path), caption: c.caption ?? '' }));

  useEffect(() => {
    if (typedAll) return;
    const t = setTimeout(() => setChars((c) => c + 2), 28);
    return () => clearTimeout(t);
  }, [chars, typedAll]);

  return (
    <div className="screen finale">
      <Confetti />
      <button className="link" onClick={onBack}>← All episodes</button>
      <div className="ep-kicker">Season finale</div>
      <h1 className="deco">The Confession</h1>

      <div className="letter" onClick={() => setChars(f.letter.length)}>
        <p className="typed">{f.letter.slice(0, chars)}{!typedAll && <span className="caret">▌</span>}</p>
      </div>

      {typedAll && (
        <div className="fade-in">
          <h2 className="exhibit-title">Recovered from the thief</h2>

          <div className="voucher">
            <div className="voucher-kicker">Exhibit D</div>
            <div className="voucher-title">{v.title || 'Gift voucher'}</div>
            {v.note && <p className="voucher-note">{v.note}</p>}
            <div className="voucher-books" aria-hidden>📚</div>
          </div>

          <div className="ticket">
            <div className="ticket-stub">
              <span>ADMIT</span>
              <strong>2</strong>
            </div>
            <div className="ticket-main">
              <div className="voucher-kicker">Exhibit E · Home cinema</div>
              <div className="ticket-title">{f.promise.title || 'Marathon night'}</div>
              {f.promise.note && <p className="voucher-note">{f.promise.note}</p>}
            </div>
          </div>

          <section className="credits">
            <div className="ep-kicker">Starring</div>
            <h2 className="deco">{state.name}</h2>
            <p>as the newest host of the podcast</p>
            {credits.length > 0 && (
              <div className="credit-photos">
                {credits.map((c, i) => (
                  <figure key={i} className="polaroid" style={{ rotate: `${((i * 53) % 9) - 4}deg` }}>
                    <img src={c.src} alt="" loading="lazy" />
                    {c.caption && <figcaption>{c.caption}</figcaption>}
                  </figure>
                ))}
              </div>
            )}
            <p className="credits-small">
              Also featuring: Teddy the doorman, Mrs. Pemberton, Lucien Marsh, Agatha the cat, and George as the thief.
            </p>
            <p className="hb">Happy birthday, Carla 🎂</p>
          </section>
        </div>
      )}
    </div>
  );
}
