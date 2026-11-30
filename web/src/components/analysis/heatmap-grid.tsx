import { SIZE, squareName } from '@/lib/replay';
import type { FC } from 'react';

const FIRST_COLUMN = 'A'.codePointAt(0) ?? 0;
const COLUMNS = Array.from({ length: SIZE }, (_, column) =>
  String.fromCodePoint(FIRST_COLUMN + column),
);
const HEAT_MIN_PCT = 20;
const HEAT_RANGE_PCT = 80;

type HeatmapProps = {
  counts: Record<string, number>;
  color: string;
  label: string;
};

// Carte de chaleur de l'arène isola (arena/web/core.js, drawHeat) : plus la case est vive, plus elle a servi.
const Heatmap: FC<HeatmapProps> = ({ counts, color, label }) => {
  const max = Math.max(1, ...Object.values(counts));
  const cells = [];
  for (let y = 0; y < SIZE; y++) {
    cells.push(
      <div key={`row-${y}`} className="label">
        {SIZE - y}
      </div>,
    );
    for (let x = 0; x < SIZE; x++) {
      const name = squareName(y * SIZE + x);
      const count = counts[name] ?? 0;
      // Même rampe qu'isola : 20 % pour une seule fois, 100 % pour la case la plus servie.
      const background = count
        ? `color-mix(in srgb, ${color} ${Math.round(HEAT_MIN_PCT + (HEAT_RANGE_PCT * count) / max)}%, var(--color-tile))`
        : undefined;
      cells.push(
        <div
          key={name}
          className="cell"
          // oxlint-disable-next-line react-perf/jsx-no-new-object-as-prop -- Native heatmap cell style varies per square count.
          style={{ background }}
          title={`${name} : ${count.toLocaleString('fr-CA')}`}
        />,
      );
    }
  }
  return (
    <figure className="heatmap">
      <div
        className="board"
        // The heatmap grid is drawn with child elements, so an img element cannot represent it.
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
        role="img"
        aria-label={`${label}, au plus ${max.toLocaleString('fr-CA')} fois sur une case`}
      >
        {cells}
        <div />
        {COLUMNS.map((column) => (
          <div key={`col-${column}`} className="label">
            {column}
          </div>
        ))}
      </div>
      <figcaption>{label}</figcaption>
    </figure>
  );
};

export { Heatmap };
