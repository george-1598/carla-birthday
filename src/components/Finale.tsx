import { useEffect, useState } from 'react';
import { photoUrl, type CaseState } from '../lib/api';
import { useLang, useT } from '../i18n';
import Confetti from './Confetti';

interface Props {
  state: CaseState;
  onBack: () => void;
}

export default function Finale({ state, onBack }: Props) {
  const t = useT();
  const { lang } = useLang();
  const f = state.finale!;
  // English lives in letter / voucher / promise; other languages in translations.
  const tr = lang === 'en' ? undefined : f.translations?.[lang];
  const letter = tr?.letter || f.letter;
  const voucherNote = tr?.voucherNote || f.voucher.note;
  const promiseTitle = tr?.promiseTitle || f.promise.title || t.marathon;
  const promiseNote = tr?.promiseNote || f.promise.note;

  const [chars, setChars] = useState(0);
  const typedAll = chars >= letter.length;
  const credits = (state.photos.credits ?? []).map(photoUrl);

  useEffect(() => {
    if (typedAll) return;
    const timer = setTimeout(() => setChars((c) => c + 2), 28);
    return () => clearTimeout(timer);
  }, [chars, typedAll]);

  return (
    <div className="screen finale">
      <Confetti />
      <button className="link" onClick={onBack}>{t.allEpisodes}</button>
      <div className="ep-kicker">{t.seasonFinale}</div>
      <h1 className="deco">{t.confession}</h1>

      <div className="letter" onClick={() => setChars(letter.length)}>
        <p className="typed">{letter.slice(0, chars)}{!typedAll && <span className="caret">▌</span>}</p>
      </div>

      {typedAll && (
        <div className="fade-in">
          <h2 className="exhibit-title">{t.recovered}</h2>

          <div className="voucher">
            <div className="voucher-kicker">{t.exhibitD}</div>
            <div className="voucher-title">{t.giftVoucher}</div>
            {voucherNote && <p className="voucher-note">{voucherNote}</p>}
            <div className="voucher-books" aria-hidden>📚</div>
          </div>

          <div className="ticket">
            <div className="ticket-stub">
              <span>{t.admit}</span>
              <strong>2</strong>
            </div>
            <div className="ticket-main">
              <div className="voucher-kicker">{t.exhibitE}</div>
              <div className="ticket-title">{promiseTitle}</div>
              {promiseNote && <p className="voucher-note">{promiseNote}</p>}
            </div>
          </div>

          <section className="credits">
            <div className="ep-kicker">{t.starring}</div>
            <h2 className="deco">{state.name}</h2>
            <p>{t.newestHost}</p>
            {credits.length > 0 && (
              <div className="credit-photos">
                {credits.map((src, i) => (
                  <figure key={i} className="polaroid" style={{ rotate: `${((i * 53) % 9) - 4}deg` }}>
                    <img src={src} alt="" loading="lazy" />
                  </figure>
                ))}
              </div>
            )}
            <p className="credits-small">{t.alsoFeaturing}</p>
            <p className="hb">{t.happyBirthday(state.name)}</p>
          </section>
        </div>
      )}
    </div>
  );
}
