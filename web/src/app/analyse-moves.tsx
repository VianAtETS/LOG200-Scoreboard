import type { TAnalysis } from '@/lib/analysis';
import { squareName } from '@/lib/replay';
import type { TStep } from '@/lib/replay';
import { cn } from '@/lib/utils';
import type { TColor } from '@/types/games.types';
import { useCallback } from 'react';
import type { MouseEvent } from 'react';

type Props = {
  steps: TStep[];
  k: number;
  go: (index: number) => void;
  analysis: TAnalysis;
  moverOf: (index: number) => TColor | undefined;
};

export function AnalysisMoves({ steps, k, go, analysis, moverOf }: Props): React.JSX.Element {
  const select = useCallback(
    (event: MouseEvent<HTMLButtonElement>): void => go(Number(event.currentTarget.value)),
    [go],
  );
  return (
    <section className="section analyse-moves" aria-labelledby="moves-title">
      <h2 id="moves-title">Coups</h2>
      <p className="analyse-note">
        <span className="crit-fine">▲</span> a gagné du territoire,{' '}
        <span className="crit-bad">▼</span> en a coûté, <span className="crit-tip">⚑</span> point de
        bascule : après lui, le perdant ne reprend jamais l&apos;avantage.
      </p>
      <ol className="move-list">
        {steps.map((step, index) =>
          step.move ? (
            <li key={step.move.destroyed}>
              <button
                type="button"
                className={cn(index === k && 'current', step.opening && 'opening')}
                aria-current={index === k}
                value={index}
                onClick={select}
              >
                <span className="move-number">{index}</span>
                <i
                  className={cn('pawn', moverOf(index))}
                  aria-label={moverOf(index) === 'red' ? 'rouge' : 'noir'}
                />
                {`${squareName(step.move.from)} → ${squareName(step.move.to)} ✕ ${squareName(step.move.destroyed)}`}
                {analysis.crit.get(index) === 'fine' && (
                  <span className="crit-fine" title="A gagné du territoire">
                    {' '}
                    ▲
                  </span>
                )}
                {analysis.crit.get(index) === 'bad' && (
                  <span className="crit-bad" title="A coûté du territoire">
                    {' '}
                    ▼
                  </span>
                )}
                {analysis.tip === index && (
                  <span className="crit-tip" title="Point de bascule">
                    {' '}
                    ⚑
                  </span>
                )}
              </button>
            </li>
          ) : null,
        )}
      </ol>
    </section>
  );
}
