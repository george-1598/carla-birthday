import { useState } from 'react';
import type { CaseState, Step } from '../lib/api';
import { EPISODES } from '../story';
import Evidence from './Evidence';

interface Props {
  state: CaseState;
  onOpen: (step: Step) => void;
  onFinale: () => void;
  onReplayIntro: () => void;
  onStartOver: () => Promise<void>;
}

export default function Hub({ state, onOpen, onFinale, onReplayIntro, onStartOver }: Props) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const startOver = async () => {
    setBusy(true);
    setFailed(false);
    try {
      await onStartOver();
    } catch {
      setFailed(true);
      setBusy(false);
    }
  };

  const next = EPISODES.find((e) => !state.solved.includes(e.step));
  const closed = !!state.finale;
  return (
    <div className="screen hub">
      <div className="cover">
        <div className="cover-art">
          <div className="mic">🎙️</div>
          <h1 className="show-title small">
            <span>Only Mysteries</span>
            <small>in the</small>
            <span>Building</span>
          </h1>
          <div className="season">Season {state.name} · a true-crime podcast</div>
        </div>
      </div>

      {closed && (
        <button className="finale-cta" onClick={onFinale}>
          <span className="stamp">Case closed</span>
          <span>Open the confession →</span>
        </button>
      )}

      <ol className="episodes">
        {EPISODES.map((ep) => {
          const solved = state.solved.includes(ep.step);
          const open = solved || ep === next;
          return (
            <li key={ep.step}>
              <button className={`ep ${solved ? 'solved' : ''} ${open ? '' : 'locked'}`} disabled={!open} onClick={() => onOpen(ep.step)}>
                <span className="ep-num">{solved ? '✓' : open ? '▶' : '🔒'}</span>
                <span className="ep-body">
                  <span className="ep-kicker">Episode {ep.number}</span>
                  <span className="ep-title">{ep.title}</span>
                  <span className="ep-teaser">{open ? ep.teaser : 'Solve the previous episode to unlock.'}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <Evidence state={state} />

      <div className="hub-footer">
        <button className="link quiet" onClick={onReplayIntro}>Replay the cold open</button>
        <button className="link quiet" onClick={() => setConfirming(true)}>Start over</button>
      </div>

      {confirming && (
        <div className="sheet-backdrop" onClick={() => !busy && setConfirming(false)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-kicker">Start over</div>
            <h2>Reopen the case from the beginning?</h2>
            <p className="typed">Every solved episode and every pinned clue will be wiped. The building forgets you were ever here.</p>
            {failed && <p className="typed">The line to the building went dead. Try again.</p>}
            <button className="btn" disabled={busy} onClick={startOver}>Yes, start over</button>
            <button className="link" disabled={busy} onClick={() => setConfirming(false)}>Keep my progress</button>
          </div>
        </div>
      )}
    </div>
  );
}
