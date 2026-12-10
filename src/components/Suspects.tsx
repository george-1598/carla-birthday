import { useState } from 'react';
import type { EpisodeProps } from '../App';
import { photoUrl } from '../lib/api';
import { SUSPECTS, type Suspect } from '../story';
import Evidence from './Evidence';

export default function Suspects({ solved, submit, onDone, state }: EpisodeProps) {
  const [pick, setPick] = useState<Suspect | null>(null);
  const [verdict, setVerdict] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [crossed, setCrossed] = useState<string[]>([]);
  const georgePhoto = photoUrl(state.photos.george);

  const accuse = async () => {
    if (!pick) return;
    setBusy(true);
    try {
      const ok = await submit(pick.id);
      if (ok) onDone();
      else {
        setVerdict(pick.wrong);
        setCrossed((c) => [...c, pick.id]);
      }
    } finally {
      setBusy(false);
      setPick(null);
    }
  };

  return (
    <div className="ep-content">
      <p className="narration">
        Everything is on the board. Five residents had the chance. Only one had the motive, the bookmark and the ribbon. Pick
        your suspect and make the accusation, live on air.
      </p>

      <Evidence state={state} />

      <div className="lineup">
        {SUSPECTS.map((s) => {
          const isGeorge = s.id === 'george';
          return (
            <button
              key={s.id}
              className={`suspect ${crossed.includes(s.id) ? 'crossed' : ''} ${solved && isGeorge ? 'guilty' : ''}`}
              disabled={solved || crossed.includes(s.id)}
              onClick={() => { setVerdict(null); setPick(s); }}
            >
              <span className="mugshot" style={isGeorge && georgePhoto ? { backgroundImage: `url("${georgePhoto}")` } : undefined}>
                {!(isGeorge && georgePhoto) && s.initials}
              </span>
              <span className="suspect-body">
                <strong>{s.name}</strong>
                <span className="role">{s.role}</span>
                <span className="alibi">Alibi: {s.alibi}</span>
              </span>
            </button>
          );
        })}
      </div>

      {verdict && <div className="verdict fade-in"><p>{verdict}</p><p className="hint">Look at the board again. The page said it plainly.</p></div>}
      {solved && (
        <div className="cta-bar done">
          <span className="stamp small">Case closed</span>
          <button className="btn" onClick={onDone}>Hear the confession</button>
        </div>
      )}

      {pick && (
        <div className="sheet-backdrop" onClick={() => setPick(null)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-kicker">You’re about to say it on air</div>
            <h2>“The thief is… {pick.name}.”</h2>
            <p className="typed">There’s no taking it back once the episode drops.</p>
            <button className="btn" disabled={busy} onClick={accuse}>Accuse {pick.name}</button>
            <button className="link" onClick={() => setPick(null)}>Wait, let me think</button>
          </div>
        </div>
      )}
    </div>
  );
}
