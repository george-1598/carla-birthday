import { useMemo, useRef, useState } from 'react';
import type { EpisodeProps } from '../App';
import { CIPHER_SHIFT } from '../story';
import { useT } from '../i18n';
import Done from './Done';

const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const shift = (text: string, n: number) =>
  text.replace(/[A-Z]/g, (c) => A[(A.indexOf(c) + n + 26 * 4) % 26]);

export default function Cipher({ solved, submit, onDone }: EpisodeProps) {
  const t = useT();
  const coded = useMemo(() => shift(t.cipherPlain, CIPHER_SHIFT), [t]);
  const [turn, setTurn] = useState(solved ? CIPHER_SHIFT : 0);
  const [busy, setBusy] = useState(false);
  const [nope, setNope] = useState(false);
  const [hint, setHint] = useState(false);
  const drag = useRef<{ x: number; turn: number } | null>(null);

  const decoded = shift(coded, -turn);
  const norm = ((turn % 26) + 26) % 26;

  const check = async () => {
    setBusy(true);
    setNope(false);
    try {
      if (!(await submit(String(norm)))) setNope(true);
    } finally {
      setBusy(false);
    }
  };

  const rotate = (by: number) => { setNope(false); setTurn((t) => t + by); };

  return (
    <div className="ep-content">
      <p className="narration">
        {t.cipherIntro[0]}<strong>{t.cipherIntro[1]}</strong>{t.cipherIntro[2]}
      </p>

      <div className="torn-page">
        <div className="page-coded">{coded}</div>
        <div className={`page-decoded ${solved ? 'solved' : ''}`}>{decoded}</div>
      </div>

      <div
        className="wheel"
        onPointerDown={(e) => { drag.current = { x: e.clientX, turn }; (e.target as HTMLElement).setPointerCapture?.(e.pointerId); }}
        onPointerMove={(e) => { if (drag.current && !solved) { setNope(false); setTurn(drag.current.turn + Math.round((drag.current.x - e.clientX) / 24)); } }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
      >
        <div className="wheel-grid">
          {A.split('').map((c, i) => (
            <span key={c} className="pair">
              <span className="pair-top">{c}</span>
              <span className="pair-bottom">{A[(i - norm + 26) % 26]}</span>
            </span>
          ))}
        </div>
        <div className="wheel-note">{t.wheelNote}</div>
      </div>

      {!solved && (
        <>
          <div className="wheel-controls">
            <button className="btn round" onClick={() => rotate(-1)} aria-label={t.shiftBack}>−</button>
            <span className="shift-read">{t.shift(norm)}</span>
            <button className="btn round" onClick={() => rotate(1)} aria-label={t.shiftForward}>+</button>
          </div>
          <div className="cta-bar">
            <button className="btn" disabled={busy} onClick={check}>{t.pageMakesSense}</button>
            {nope && <p className="nope">{t.nope}</p>}
            {!hint ? (
              <button className="link" onClick={() => setHint(true)}>{t.needHint}</button>
            ) : (
              <p className="hint">{t.hint}</p>
            )}
          </div>
        </>
      )}
      {solved && <Done onDone={onDone} text={t.cipherDone(t.cipherPlain)} />}
    </div>
  );
}
