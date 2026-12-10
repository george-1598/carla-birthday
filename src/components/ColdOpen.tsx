import { useEffect, useState } from 'react';
import Skyline from './Skyline';

export default function ColdOpen({ name, onDone }: { name: string; onDone: () => void }) {
  const lines = [
    'New York. The night before December 11th.',
    'In a grand old building on the Upper West Side, something has gone missing.',
    'A birthday present. Taken from the mailroom.',
    'The residents have started a podcast to crack the case. They need a new host.',
    `${name}, this one’s yours.`,
  ];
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
          <div className="on-air">● On air</div>
          <h1 className="show-title">
            <span>Only Mysteries</span>
            <small>in the</small>
            <span>Building</span>
          </h1>
          <div className="season">Season {name}</div>
          <button className="btn big" onClick={onDone}>Start recording 🎙️</button>
        </div>
      )}
      {!finished && <p className="skip">tap to skip</p>}
      <Skyline />
    </div>
  );
}
