import { useGetHeatmaps } from '@/dao/hooks/use-games';
import type { FC, ReactNode } from 'react';
import { Heatmap } from './heatmap-grid';

type BuildHeatmapsProps = { team: string; build: string | undefined; color: string; name: string };

// Les deux cartes d'une version : où son pion est arrivé, quelles cases elle a détruites.
const BuildHeatmaps: FC<BuildHeatmapsProps> = ({ team, build, color, name }) => {
  const { data, error } = useGetHeatmaps(team);
  const map = data?.find((entry) => entry.build === (build ?? null));
  let content: ReactNode = <p>Chargement des cartes…</p>;
  if (error) {
    content = <p>Cartes indisponibles : {error.message}</p>;
  } else if (data) {
    content = map ? (
      <div className="heat-maps">
        <Heatmap counts={map.moves} color={color} label="Arrivées du pion" />
        <Heatmap counts={map.blocks} color={color} label="Cases détruites" />
      </div>
    ) : (
      <p>Aucune partie de cette version hors tournoi.</p>
    );
  }
  return (
    <div className="heat-side">
      <h3>
        {name}
        {map && `, ${map.games.toLocaleString('fr-CA')} partie${map.games > 1 ? 's' : ''}`}
      </h3>
      {content}
    </div>
  );
};

export { BuildHeatmaps };
