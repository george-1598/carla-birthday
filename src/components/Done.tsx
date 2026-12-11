import { useT } from '../i18n';

export default function Done({ text, onDone, label }: { text: string; onDone: () => void; label?: string }) {
  const t = useT();
  return (
    <div className="cta-bar done fade-in">
      <span className="stamp small">{t.solved}</span>
      <p>{text}</p>
      <button className="btn" onClick={onDone}>{label ?? t.backToEpisodes}</button>
    </div>
  );
}
