import { describe } from '@/lib/analysis';
import type { TColor } from '@/types/games.types';
import { COLORS } from './analyse-data';

const STAT_KEYS = ['min', 'mean', 'median', 'max', 'sd', 'n'] as const;

export type StatMeasure = { label: string; values: Record<TColor, number[]> };

type Props = {
  measure: StatMeasure;
  name: (color: TColor) => string;
};

export function AnalysisStatRows({ measure, name }: Props): React.JSX.Element {
  return (
    <>
      {COLORS.map((color) => {
        const stats = describe(measure.values[color]);
        return (
          <tr key={`${measure.label}-${color}`}>
            {color === 'red' && (
              <th scope="rowgroup" rowSpan={2}>
                {measure.label}
              </th>
            )}
            <td>{name(color)}</td>
            {stats ? (
              STAT_KEYS.map((key) => (
                <td key={key} className="tabular-nums">
                  {stats[key].toLocaleString('fr-CA', { maximumFractionDigits: 1 })}
                </td>
              ))
            ) : (
              <td colSpan={6}>–</td>
            )}
          </tr>
        );
      })}
    </>
  );
}
