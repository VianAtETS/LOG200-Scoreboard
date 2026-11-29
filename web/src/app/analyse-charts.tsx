import { AnalysisChart } from '@/components/analysis/analysis-chart';
import type { TAnalysis } from '@/lib/analysis';
import type { TColor, TGame } from '@/types/games.types';
import { COLORS, MEASURES } from './analyse-data';
import type { Point, Timed } from './analyse-data';

// Le pion noir se fond dans le fond sombre : le texte reste lisible dans les deux thèmes.
const LEGEND = { red: { color: 'var(--color-pawn-red)' }, black: { color: 'var(--color-text)' } };

type ChartData = {
  title: string;
  lines: { color: string; values: number[] }[];
  bars: { color: string; at: number; value: number }[];
  reference?: number | undefined;
};

type Props = {
  analysis: TAnalysis;
  game: TGame;
  timed: Timed[];
  depths: Point[];
  rates: Point[];
  last: number;
  k: number;
  crit: number[];
  go: (index: number) => void;
  name: (color: TColor) => string;
};

export function AnalysisCharts({
  analysis,
  game,
  timed,
  depths,
  rates,
  last,
  k,
  crit,
  go,
  name,
}: Props): React.JSX.Element {
  const charts: ChartData[] = MEASURES.map((measure) => ({
    title: `${measure.label} : ${measure.hint}`,
    lines: COLORS.map((color) => ({
      color: LEGEND[color].color,
      values: analysis[color][measure.key],
    })),
    bars: [],
  }));
  if (timed.length > 0) {
    charts.push({
      title: `Temps par coup (ms)${game.time_ms !== undefined && game.time_ms !== 0 ? `, ${game.time_ms} ms alloués` : ''}`,
      lines: [],
      bars: timed.map((time) => ({ color: LEGEND[time.color].color, value: time.ms, at: time.at })),
      reference: game.time_ms,
    });
  }
  for (const { title, points } of [
    { title: 'Profondeur terminée par le bot', points: depths },
    { title: 'Nœuds par seconde du bot', points: rates },
  ]) {
    if (points.length > 0) {
      charts.push({
        title,
        lines: [],
        bars: points.map(({ color, at, value }) => ({ color: LEGEND[color].color, at, value })),
      });
    }
  }
  return (
    <section className="section analyse-charts" aria-labelledby="charts-title">
      <h2 id="charts-title">Au fil de la partie</h2>
      <p className="analyse-legend">
        {COLORS.map((color) => (
          <span key={color} className="legend-line" style={LEGEND[color]}>
            <span>{name(color)}</span>
          </span>
        ))}
        <span className="legend-mark chart-cursor">position affichée</span>
        {crit.length > 0 && <span className="legend-mark chart-crit">coups critiques</span>}
        {analysis.tip !== null && <span className="legend-mark chart-tip">bascule</span>}
      </p>
      {charts.map((chart) => (
        <AnalysisChart
          key={chart.title}
          title={chart.title}
          lines={chart.lines}
          bars={chart.bars}
          reference={chart.reference}
          last={last}
          cursor={k}
          crit={crit}
          tip={analysis.tip}
          onPick={go}
        />
      ))}
    </section>
  );
}
