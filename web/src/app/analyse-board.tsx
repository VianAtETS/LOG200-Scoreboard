import { Board } from '@/components/board/board';
import { FirstIcon, LastIcon, NextIcon, PrevIcon } from '@/components/icons/icons';
import type { TAnalysis } from '@/lib/analysis';
import { signed } from '@/lib/format';
import type { TStep } from '@/lib/replay';
import type { TColor } from '@/types/games.types';
import { useCallback } from 'react';
import type { MouseEvent } from 'react';
import { COLORS, MEASURES } from './analyse-data';

type Props = {
  step: TStep;
  k: number;
  last: number;
  prevCrit: number | undefined;
  nextCrit: number | undefined;
  go: (index: number) => void;
  analysis: TAnalysis;
  name: (color: TColor) => string;
};

export function AnalysisBoard({
  step,
  k,
  last,
  prevCrit,
  nextCrit,
  go,
  analysis,
  name,
}: Props): React.JSX.Element {
  const controls = [
    { label: 'Coup critique précédent', index: prevCrit, Icon: FirstIcon },
    { label: 'Coup précédent', index: k > 0 ? k - 1 : undefined, Icon: PrevIcon },
    { label: 'Coup suivant', index: k < last ? k + 1 : undefined, Icon: NextIcon },
    { label: 'Coup critique suivant', index: nextCrit, Icon: LastIcon },
  ];
  const select = useCallback(
    (event: MouseEvent<HTMLButtonElement>): void => go(Number(event.currentTarget.value)),
    [go],
  );
  return (
    <section className="section analyse-board" aria-label="Position analysée">
      <div className="board-wrap">
        <Board step={step} index={k} label={`Position après le coup ${k} sur ${last}`} />
      </div>
      <div className="replay-controls">
        {controls.map(({ label, index, Icon }) => (
          <button
            key={label}
            className="icon"
            type="button"
            aria-label={label}
            disabled={index === undefined}
            value={index}
            onClick={select}
          >
            <Icon />
          </button>
        ))}
      </div>
      <p className="analyse-keys">← → coup par coup, ↑ ↓ coups critiques, Début et Fin.</p>
      <table className="analyse-measures">
        <caption>
          {k
            ? `Après le coup ${k} sur ${last}${step.opening ? ' (ouverture)' : ''}`
            : 'Position initiale'}
        </caption>
        <thead>
          <tr>
            <th scope="col">Mesure</th>
            {COLORS.map((color) => (
              <th key={color} scope="col">
                {name(color)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {MEASURES.map((measure) => (
            <tr key={measure.key}>
              <th scope="row" title={measure.hint}>
                {measure.label}
              </th>
              {COLORS.map((color) => {
                const values = analysis[color][measure.key];
                const value = values[k];
                const previous = values[k - 1];
                const delta = value === undefined || previous === undefined ? 0 : value - previous;
                return (
                  <td key={color}>
                    {value}
                    {delta !== 0 && <em className={delta > 0 ? 'up' : 'down'}> {signed(delta)}</em>}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
