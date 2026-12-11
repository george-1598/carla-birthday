import { useState } from 'react';
import type { EpisodeProps } from '../App';
import { remember, store } from '../lib/api';
import { CLUE_ICONS, CLUE_IDS, UNITS } from '../story';
import { useT } from '../i18n';

type Unit = (typeof UNITS)[number];
import Done from './Done';

export default function Building({ solved, submit, onDone }: EpisodeProps) {
  const t = useT();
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
        {t.buildingIntro[0]}<strong>{t.buildingIntro[1]}</strong>{t.buildingIntro[2]}
      </p>

      <div className="clue-count">
        {CLUE_IDS.map((c) => {
          const got = solved || found.some((u) => u.clue === c);
          return <span key={c} className={`clue-slot ${got ? 'got' : ''}`}>{got ? CLUE_ICONS[c] : '?'}</span>;
        })}
      </div>

      <div className="facade">
        <div className="crown" aria-hidden><span /><span /><span /></div>
        {UNITS.map((u) => {
          const visited = searched.includes(u.id);
          return (
            <button key={u.id} className={`floor ${u.id === 'roof' ? 'roof' : ''} ${u.id === 'mail' ? 'basement' : ''}`} onClick={() => visit(u)}>
              <span className="floor-label">{t.units[u.id].label ?? u.id}</span>
              <span className={`window ${visited ? 'visited' : 'lit'}`} />
              <span className={`window ${visited ? 'visited' : ''} ${u.clue && visited ? 'has-clue' : ''}`}>
                {u.clue && visited ? CLUE_ICONS[u.clue] : ''}
              </span>
              <span className={`window ${visited ? 'visited' : 'lit'}`} />
            </button>
          );
        })}
        <div className="awning">THE BELLMONT</div>
      </div>

      {allFound && !solved && (
        <div className="cta-bar fade-in">
          <p>{t.threeCluesFound}</p>
          <button className="btn" disabled={busy} onClick={wrap}>{t.wrapEpisode}</button>
        </div>
      )}
      {solved && <Done onDone={onDone} text={t.buildingDone} />}

      {open && (
        <div className="sheet-backdrop" onClick={() => setOpen(null)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-kicker">{t.units[open.id].label ?? open.id}</div>
            <h2>{t.units[open.id].resident}</h2>
            <p className="typed">{t.units[open.id].text}</p>
            {open.clue && (
              <div className="found">
                <span>{CLUE_ICONS[open.clue]}</span> <strong>{t.clues[open.clue].name}</strong> {t.pinned}
              </div>
            )}
            <button className="btn" onClick={() => setOpen(null)}>{t.backToBuilding}</button>
          </div>
        </div>
      )}
    </div>
  );
}
