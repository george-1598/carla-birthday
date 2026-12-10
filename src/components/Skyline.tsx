/** A row of city blocks with a few lit windows, drawn once. */
const BLOCKS = [
  [8, 46], [6, 70], [10, 58], [7, 88], [9, 40], [12, 100], [7, 64], [8, 52], [10, 80], [6, 44], [9, 72],
];

export default function Skyline() {
  let x = 0;
  return (
    <svg className="skyline" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
      {BLOCKS.map(([w, h], i) => {
        const bx = x;
        x += w + 0.4;
        const windows = [];
        for (let wy = 100 - h + 4; wy < 96; wy += 7) {
          for (let wx = bx + 1.5; wx < bx + w - 1.5; wx += 2.6) {
            if ((wx * 7 + wy * 3 + i) % 5 < 1.2) windows.push(<rect key={`${wx}-${wy}`} x={wx} y={wy} width={1.1} height={2.2} className="lit" />);
          }
        }
        return (
          <g key={i}>
            <rect x={bx} y={100 - h} width={w} height={h} className="block" />
            {windows}
          </g>
        );
      })}
    </svg>
  );
}
