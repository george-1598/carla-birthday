export default function Done({ text, onDone, label = 'Back to the episodes' }: { text: string; onDone: () => void; label?: string }) {
  return (
    <div className="cta-bar done fade-in">
      <span className="stamp small">Solved</span>
      <p>{text}</p>
      <button className="btn" onClick={onDone}>{label}</button>
    </div>
  );
}
