import { useState } from 'react';
import type { EpisodeProps } from '../App';
import { remember, store } from '../lib/api';
import { CLUES, UNITS, type Unit } from '../story';
import Done from './Done';

export default function Building({ solved, submit, onDone }: EpisodeProps) {
  const [searched, setSearched] = useState<string[]>(() => remember('searched', []));
  const [open, setOpen] = useState<Unit | null>(null);
  const [busy, setBusy] = useState(false);

  const found = UNITS.filter((u) => u.clue && searched.includes(u.id));
  const allFound = solved || found.length === 3;

  const visit = (u: Unit) => {
    setOpen(u);
    if (!searched.includes(u.id)) {
      const next = [...searched, u.id];
      setSearched(next);
      store('searched', next);
    }
  };

  const wrap = async () => {
    setBusy(true);
    try {
      if (await submit('page+bookmark+ribbon')) onDone();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="ep-content">
      <p className="narration">
        The present is gone. The building is quiet, but someone in here knows something. Tap a window to knock on a door.
        Find <strong>three clues</strong>.
      </p>

      <div className="clue-count">
        {(['page', 'bookmark', 'ribbon'] as const).map((c) => {
          const got = solved || found.some((u) => u.clue === c);
          return <span key={c} className={`clue-slot ${got ? 'got' : ''}`}>{got ? CLUES[c].icon : '?'}</span>;
        })}
      </div>

      <div className="facade">
        <div className="crown" aria-hidden><span /><span /><span /></div>
        {UNITS.map((u) => {
          const visited = searched.includes(u.id);
          return (
            <button key={u.id} className={`floor ${u.id === 'roof' ? 'roof' : ''} ${u.id === 'mail' ? 'basement' : ''}`} onClick={() => visit(u)}>
              <span className="floor-label">{u.label}</span>
              <span className={`window ${visited ? 'visited' : 'lit'}`} />
              <span className={`window ${visited ? 'visited' : ''} ${u.clue && visited ? 'has-clue' : ''}`}>
                {u.clue && visited ? CLUES[u.clue].icon : ''}
              </span>
              <span className={`window ${visited ? 'visited' : 'lit'}`} />
            </button>
          );
        })}
        <div className="awning">THE BELLMONT</div>
      </div>

      {allFound && !solved && (
        <div className="cta-bar fade-in">
          <p>Three clues. That torn page is the strangest of them…</p>
          <button className="btn" disabled={busy} onClick={wrap}>Wrap the episode</button>
        </div>
      )}
      {solved && <Done onDone={onDone} text="Three clues pinned to the board. Next: that torn page." />}

      {open && (
        <div className="sheet-backdrop" onClick={() => setOpen(null)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-kicker">{open.label}</div>
            <h2>{open.resident}</h2>
            <p className="typed">{open.text}</p>
            {open.clue && (
              <div className="found">
                <span>{CLUES[open.clue].icon}</span> <strong>{CLUES[open.clue].name}</strong> pinned to the evidence board
              </div>
            )}
            <button className="btn" onClick={() => setOpen(null)}>Back to the building</button>
          </div>
        </div>
      )}
    </div>
  );
}
