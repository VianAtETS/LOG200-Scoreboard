import type { TAnalysis } from '@/lib/analysis';
import type { TColor } from '@/types/games.types';
import { AnalysisStatRows } from './analyse-stat-rows';
import type { StatMeasure } from './analyse-stat-rows';

const HEADERS = ['Min', 'Moyenne', 'Médiane', 'Max', 'Écart type', 'N'];

type Point = { color: TColor; value: number };

type Props = {
  analysis: TAnalysis;
  timed: { color: TColor; ms: number }[];
  depths: Point[];
  rates: Point[];
  name: (color: TColor) => string;
};

function pointsByColor(points: Point[]): Record<TColor, number[]> {
  const values: Record<TColor, number[]> = { red: [], black: [] };
  for (const point of points) {
    values[point.color].push(point.value);
  }
  return values;
}

export function AnalysisStats({ analysis, timed, depths, rates, name }: Props): React.JSX.Element {
  const measures: StatMeasure[] = [
    { label: 'Territoire', values: { red: analysis.red.terr, black: analysis.black.terr } },
    { label: 'Mobilité', values: { red: analysis.red.mob, black: analysis.black.mob } },
    { label: 'Région', values: { red: analysis.red.reg, black: analysis.black.reg } },
  ];
  if (timed.length > 0) {
    measures.unshift({
      label: 'Temps par coup (ms)',
      values: pointsByColor(timed.map(({ color, ms }) => ({ color, value: ms }))),
    });
  }
  if (depths.length > 0) {
    measures.push({ label: 'Profondeur du bot', values: pointsByColor(depths) });
  }
  if (rates.length > 0) {
    measures.push({ label: 'Nœuds par seconde', values: pointsByColor(rates) });
  }
  return (
    <section className="section analyse-stats" aria-labelledby="stats-title">
      <h2 id="stats-title">Statistiques</h2>
      <div className="analyse-scroll">
        <table aria-labelledby="stats-title" className="analyse-table">
          <thead>
            <tr>
              <th scope="col">Mesure</th>
              <th scope="col">Couleur</th>
              {HEADERS.map((header) => (
                <th key={header} scope="col">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {measures.map((measure) => (
              <AnalysisStatRows key={measure.label} measure={measure} name={name} />
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
