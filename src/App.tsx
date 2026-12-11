import { useCallback, useEffect, useState } from 'react';
import { caseToken, forgetLocal, loadCase, remember, restart, solve, store, type CaseState, type Step } from './lib/api';
import { EPISODES } from './story';
import ColdOpen from './components/ColdOpen';
import Hub from './components/Hub';
import Building from './components/Building';
import Cipher from './components/Cipher';
import SlidePuzzle from './components/SlidePuzzle';
import Suspects from './components/Suspects';
import Finale from './components/Finale';

type View = { kind: 'hub' } | { kind: 'episode'; step: Step } | { kind: 'finale' };

export default function App() {
  const [token] = useState(caseToken);
  const [state, setState] = useState<CaseState | null | undefined>(undefined);
  const [failed, setFailed] = useState(false);
  const [introSeen, setIntroSeen] = useState(() => remember('intro', false));
  const [view, setView] = useState<View>({ kind: 'hub' });

  const load = useCallback(() => {
    if (!token) {
      setState(null);
      return;
    }
    setFailed(false);
    loadCase(token).then(setState, () => setFailed(true));
  }, [token]);
  useEffect(() => {
    load();
  }, [load]);

  // Braces matter: newer browsers return a Promise from scrollTo.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view]);

  /** Sends an answer; on success goes back to the hub (or to the finale). */
  const submit = useCallback(
    async (step: Step, answer: string): Promise<boolean> => {
      if (!token) return false;
      const res = await solve(token, step, answer);
      setState(res.state);
      return res.ok;
    },
    [token],
  );

  if (failed) {
    return (
      <Screen>
        <p className="typed">The line to the building went dead.</p>
        <button className="btn" onClick={load}>Try again</button>
      </Screen>
    );
  }
  if (state === undefined) return <Screen><p className="typed blink">Opening the case file…</p></Screen>;
  if (state === null) {
    return (
      <Screen>
        <h1 className="deco">Private investigation</h1>
        <p className="typed">This case file is sealed. If you were sent a link, open it again from the message.</p>
      </Screen>
    );
  }

  if (!introSeen) {
    return <ColdOpen name={state.name} onDone={() => { store('intro', true); setIntroSeen(true); }} />;
  }

  const back = () => setView({ kind: 'hub' });
  const done = (step: Step) => (step === 'accuse' ? setView({ kind: 'finale' }) : back());

  if (view.kind === 'finale' && state.finale) {
    return <Finale state={state} onBack={back} />;
  }
  if (view.kind === 'episode') {
    const ep = EPISODES.find((e) => e.step === view.step)!;
    const solved = state.solved.includes(view.step);
    const props = { solved, submit: (a: string) => submit(view.step, a), onDone: () => done(view.step), state };
    return (
      <div className="episode">
        <header className="ep-head">
          <button className="link" onClick={back}>← All episodes</button>
          <div className="ep-kicker">Episode {ep.number}</div>
          <h1 className="deco">{ep.title}</h1>
        </header>
        {view.step === 'search' && <Building {...props} />}
        {view.step === 'cipher' && <Cipher {...props} />}
        {view.step === 'photo' && <SlidePuzzle {...props} />}
        {view.step === 'accuse' && <Suspects {...props} />}
      </div>
    );
  }
  return (
    <Hub
      state={state}
      onOpen={(step) => setView({ kind: 'episode', step })}
      onFinale={() => setView({ kind: 'finale' })}
      onReplayIntro={() => { store('intro', false); setIntroSeen(false); }}
      onStartOver={async () => {
        const fresh = await restart(token!);
        forgetLocal();
        setState(fresh);
        setIntroSeen(false);
      }}
    />
  );
}

function Screen({ children }: { children: React.ReactNode }) {
  return <div className="screen center">{children}</div>;
}

export interface EpisodeProps {
  solved: boolean;
  submit: (answer: string) => Promise<boolean>;
  onDone: () => void;
  state: CaseState;
}
