import { useEffect, useState } from 'react';
import Skyline from './Skyline';
import { useT } from '../i18n';

export default function ColdOpen({ name, onDone }: { name: string; onDone: () => void }) {
  const t = useT();
  const lines = t.coldLines(name);
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (shown > lines.length) return;
    const t = setTimeout(() => setShown((n) => n + 1), shown === 0 ? 600 : 2300);
    return () => clearTimeout(t);
  }, [shown, lines.length]);
  const finished = shown > lines.length;

  return (
    <div className="cold-open" onClick={() => !finished && setShown(lines.length + 1)}>
      <div className="cold-lines">
        {lines.slice(0, shown).map((l, i) => (
          <p key={i} className="typed fade-in">{l}</p>
        ))}
      </div>
      {finished && (
        <div className="cold-title fade-in">
          <div className="on-air">{t.onAir}</div>
          <h1 className="show-title">
            <span>Only Mysteries</span>
            <small>in the</small>
            <span>Building</span>
          </h1>
          <div className="season">{t.season(name)}</div>
          <button className="btn big" onClick={onDone}>{t.startRecording}</button>
        </div>
      )}
      {!finished && <p className="skip">{t.tapToSkip}</p>}
      <Skyline />
    </div>
  );
}
