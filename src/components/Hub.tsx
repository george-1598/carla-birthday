import { useState } from 'react';
import type { CaseState, Step } from '../lib/api';
import { EPISODES } from '../story';
import Evidence from './Evidence';
import { useT } from '../i18n';

interface Props {
  state: CaseState;
  onOpen: (step: Step) => void;
  onFinale: () => void;
  onReplayIntro: () => void;
  onStartOver: () => Promise<void>;
}

export default function Hub({ state, onOpen, onFinale, onReplayIntro, onStartOver }: Props) {
  const t = useT();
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
          <div className="season">{t.seasonPodcast(state.name)}</div>
        </div>
      </div>

      {closed && (
        <button className="finale-cta" onClick={onFinale}>
          <span className="stamp">{t.caseClosed}</span>
          <span>{t.openConfession}</span>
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
                  <span className="ep-kicker">{t.episode(ep.number)}</span>
                  <span className="ep-title">{t.episodes[ep.number - 1].title}</span>
                  <span className="ep-teaser">{open ? t.episodes[ep.number - 1].teaser : t.solvePrevious}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <Evidence state={state} />

      <div className="hub-footer">
        <button className="link quiet" onClick={onReplayIntro}>{t.replayIntro}</button>
        <button className="link quiet" onClick={() => setConfirming(true)}>{t.startOver}</button>
      </div>

      {confirming && (
        <div className="sheet-backdrop" onClick={() => !busy && setConfirming(false)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-kicker">{t.startOver}</div>
            <h2>{t.startOverTitle}</h2>
            <p className="typed">{t.startOverText}</p>
            {failed && <p className="typed">{t.lineDead}</p>}
            <button className="btn" disabled={busy} onClick={startOver}>{t.startOverYes}</button>
            <button className="link" disabled={busy} onClick={() => setConfirming(false)}>{t.keepProgress}</button>
          </div>
        </div>
      )}
    </div>
  );
}
