import { ProfileSection } from '@/components/profile/profile-section';
// Page analyse : une partie rejouée coup par coup avec la mobilité, le territoire et la région de chaque
// couleur, ses coups critiques et son point de bascule (lib/analysis.ts). Sans ?game=, la dernière partie.

import {
  AnalysisBoard,
  AnalysisCharts,
  AnalysisMoves,
  AnalysisStats,
  BuildHeatmaps,
  moveData,
  useAnalysisNavigation,
  useAnalysisSources,
} from './analyse-parts';
import { Masthead } from '@/components/masthead/masthead';
import { GameInfo } from '@/components/replay/replay-section';
import { analyse } from '@/lib/analysis';
import { versionOf } from '@/lib/format';
import { positions } from '@/lib/replay';
import { withProviders } from '@/providers/with-providers';
import type { TColor } from '@/types/games.types';
import { useCallback, useMemo } from 'react';
import type { ReactNode } from 'react';

const AnalysePageContent = (): React.JSX.Element => {
  const { summaryQuery, gameQuery, gameParam, row } = useAnalysisSources();
  const { data: summary, error: summaryError } = summaryQuery;
  const { data: game, error: gameError } = gameQuery;
  const builds = useMemo(() => new Map(Object.entries(summary?.builds ?? {})), [summary]);
  const version = useCallback(
    (team: string, build?: string) => versionOf(builds, team, build),
    [builds],
  );

  const steps = useMemo(() => (game ? positions(game) : []), [game]);
  const analysis = useMemo(() => (game ? analyse(steps, game) : null), [game, steps]);

  const crit = useMemo(
    () => [...(analysis?.crit.keys() ?? [])].toSorted((left, right) => left - right),
    [analysis],
  );
  const { last, k, go, prevCrit, nextCrit } = useAnalysisNavigation(steps.length, crit);

  const { timed, depths, rates, moverOf } = useMemo(() => moveData(game, steps), [game, steps]);

  const failure = gameError ?? (gameParam !== null && gameParam !== '' ? null : summaryError);
  const step = steps[k];
  const name = useCallback(
    (color: TColor): string =>
      game ? `${game[color].team} (${color === 'red' ? 'rouge' : 'noir'})` : '',
    [game],
  );
  let replayInfo: ReactNode = 'Aucune partie à analyser.';
  if (failure) {
    replayInfo = `Partie indisponible : ${failure.message}`;
  } else if (game) {
    replayInfo = <GameInfo game={game} versionOf={version} />;
  } else if (row || !summary) {
    replayInfo = 'Chargement de la partie…';
  }

  return (
    <>
      <Masthead current="analyse" />
      <main className="layout analyse-layout">
        <section className="section analyse-head" aria-labelledby="analyse-title">
          <h2 id="analyse-title">Analyse</h2>
          <p className="replay-info">{replayInfo}</p>
        </section>

        {game && analysis && step && (
          <>
            <AnalysisBoard
              step={step}
              k={k}
              last={last}
              prevCrit={prevCrit}
              nextCrit={nextCrit}
              go={go}
              analysis={analysis}
              name={name}
            />
            <AnalysisMoves steps={steps} k={k} go={go} analysis={analysis} moverOf={moverOf} />
            <AnalysisCharts
              analysis={analysis}
              game={game}
              timed={timed}
              depths={depths}
              rates={rates}
              last={last}
              k={k}
              crit={crit}
              go={go}
              name={name}
            />
            <AnalysisStats
              analysis={analysis}
              timed={timed}
              depths={depths}
              rates={rates}
              name={name}
            />
            <section className="section analyse-heat" aria-labelledby="heat-title">
              <h2 id="heat-title">Cartes des versions</h2>
              <p className="analyse-note">
                Toutes les parties de la version de chaque équipe, hors tournois : plus la case est
                vive, plus son pion y est arrivé ou plus elle l’a détruite. Survoler une case donne
                son compte.
              </p>
              <div className="heat-sides">
                {(['red', 'black'] as const).map((color) => (
                  <BuildHeatmaps
                    key={color}
                    team={game[color].team}
                    build={game[color].build}
                    color={color === 'red' ? 'var(--color-pawn-red)' : 'var(--color-text)'}
                    name={`${game[color].team} ${version(game[color].team, game[color].build)}`.trim()}
                  />
                ))}
              </div>
            </section>

            <ProfileSection game={game} />
          </>
        )}
      </main>
    </>
  );
};

export const AnalysePage = withProviders(AnalysePageContent);
