import { useState } from 'react';
import type { EpisodeProps } from '../App';
import { photoUrl } from '../lib/api';
import { SUSPECTS } from '../story';
import { useT } from '../i18n';
import Evidence from './Evidence';

export default function Suspects({ solved, submit, onDone, state }: EpisodeProps) {
  const t = useT();
  const [pick, setPick] = useState<string | null>(null);
  const [verdict, setVerdict] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [crossed, setCrossed] = useState<string[]>([]);
  const georgePhoto = photoUrl(state.photos.george);

  const accuse = async () => {
    if (!pick) return;
    setBusy(true);
    try {
      const ok = await submit(pick);
      if (ok) onDone();
      else {
        setVerdict(pick);
        setCrossed((c) => [...c, pick]);
      }
    } finally {
      setBusy(false);
      setPick(null);
    }
  };

  return (
    <div className="ep-content">
      <p className="narration">{t.suspectsIntro}</p>

      <Evidence state={state} />

      <div className="lineup">
        {SUSPECTS.map((s) => {
          const isGeorge = s.id === 'george';
          const text = t.suspects[s.id];
          return (
            <button
              key={s.id}
              className={`suspect ${crossed.includes(s.id) ? 'crossed' : ''} ${solved && isGeorge ? 'guilty' : ''}`}
              disabled={solved || crossed.includes(s.id)}
              onClick={() => { setVerdict(null); setPick(s.id); }}
            >
              <span className="mugshot" style={isGeorge && georgePhoto ? { backgroundImage: `url("${georgePhoto}")` } : undefined}>
                {!(isGeorge && georgePhoto) && s.initials}
              </span>
              <span className="suspect-body">
                <strong>{text.name}</strong>
                <span className="role">{text.role}</span>
                <span className="alibi">{t.alibi} {text.alibi}</span>
              </span>
            </button>
          );
        })}
      </div>

      {verdict && (
        <div className="verdict fade-in">
          <p>{t.suspects[verdict].wrong}</p>
          <p className="hint">{t.lookAgain}</p>
        </div>
      )}
      {solved && (
        <div className="cta-bar done">
          <span className="stamp small">{t.caseClosed}</span>
          <button className="btn" onClick={onDone}>{t.hearConfession}</button>
        </div>
      )}

      {pick && (
        <div className="sheet-backdrop" onClick={() => setPick(null)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-kicker">{t.aboutToSay}</div>
            <h2>{t.theThiefIs(t.suspects[pick].name)}</h2>
            <p className="typed">{t.noTakingBack}</p>
            <button className="btn" disabled={busy} onClick={accuse}>{t.accuse(t.suspects[pick].name)}</button>
            <button className="link" onClick={() => setPick(null)}>{t.waitThink}</button>
          </div>
        </div>
      )}
    </div>
  );
}
