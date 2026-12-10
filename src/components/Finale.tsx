import { useEffect, useMemo, useState } from 'react';
import { photoUrl, pickWeekend, type CaseState } from '../lib/api';
import Confetti from './Confetti';

interface Props {
  token: string;
  state: CaseState;
  onState: (s: CaseState) => void;
  onBack: () => void;
}

/** Weekends from next month for half a year, e.g. "Sat 9 – Sun 10 January". */
function weekends(): string[] {
  const out: string[] = [];
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() + 1);
  const end = new Date(d);
  end.setMonth(end.getMonth() + 6);
  while (d.getDay() !== 6) d.setDate(d.getDate() + 1);
  for (; d < end; d.setDate(d.getDate() + 7)) {
    const sun = new Date(d);
    sun.setDate(sun.getDate() + 1);
    const m = (x: Date) => x.toLocaleDateString('en-GB', { month: 'long' });
    out.push(`Sat ${d.getDate()}${m(d) !== m(sun) ? ` ${m(d)}` : ''} – Sun ${sun.getDate()} ${m(sun)} ${sun.getFullYear()}`);
  }
  return out;
}

export default function Finale({ token, state, onState, onBack }: Props) {
  const f = state.finale!;
  const [chars, setChars] = useState(0);
  const typedAll = chars >= f.letter.length;
  const [pick, setPick] = useState(f.promisePick ?? '');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(!!f.promisePick);
  const options = useMemo(weekends, []);
  const v = f.voucher;
  const credits = (state.photos.credits ?? []).map((c) => (typeof c === 'string' ? { src: photoUrl(c), caption: '' } : { src: photoUrl(c.path), caption: c.caption ?? '' }));

  useEffect(() => {
    if (typedAll) return;
    const t = setTimeout(() => setChars((c) => c + 2), 28);
    return () => clearTimeout(t);
  }, [chars, typedAll]);

  const save = async (value: string) => {
    setPick(value);
    if (!value) return;
    setSaving(true);
    try {
      onState(await pickWeekend(token, value));
      setSaved(true);
    } finally {
      setSaving(false);
    }
  };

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
            {v.amount && <div className="voucher-amount">{v.amount}</div>}
            {v.code && <div className="voucher-code">{v.code}</div>}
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
              <label className="ticket-pick">
                <span>Pencil in a weekend:</span>
                <select value={pick} disabled={saving} onChange={(e) => save(e.target.value)}>
                  <option value="">Choose…</option>
                  {pick && !options.includes(pick) && pick !== 'Surprise me' && <option value={pick}>{pick}</option>}
                  {options.map((o) => <option key={o} value={o}>{o}</option>)}
                  <option value="Surprise me">Surprise me</option>
                </select>
              </label>
              {saved && pick && <p className="ticket-saved">Booked: {pick}. George has been notified (by the database).</p>}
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
