import { queryKeys } from '@/dao/hooks/query-keys';
import { getTemplateShare } from '@/dao/scoreboard.repository';
import { formatProfileNumber } from '@/lib/profile';
import type { TGame } from '@/types/games.types';
import { useQuery } from '@tanstack/react-query';
import type { FC } from 'react';

const TEMPLATE_SHARE_STALE_MS = 60_000;

const formatPublishedMethods = (methods: Record<string, number>): string => {
  const parts: string[] = [];
  for (const [method, share] of Object.entries(methods)) {
    if (share > 0) {
      parts.push(`${method} ${formatProfileNumber(share, 1)} %`);
    }
  }
  return parts.length > 0 ? parts.join(', ') : 'aucune méthode du gabarit';
};

// Part publiée de chaque côté de la partie ; rien si aucune équipe ne publie.
const TemplateShares: FC<{ game: TGame }> = ({ game }) => {
  const sides = (['red', 'black'] as const).flatMap((color) => {
    const { team, build } = game[color];
    return build !== undefined && build !== '' ? [{ team, build }] : [];
  });
  const { data } = useQuery({
    queryKey: [queryKeys.templateShare, game.id],
    queryFn: async () =>
      Promise.all(sides.map(async (side) => getTemplateShare(side.team, side.build))),
    staleTime: TEMPLATE_SHARE_STALE_MS,
  });
  const published = (data ?? []).flatMap((share) => (share ? [share] : []));
  if (published.length === 0) {
    return null;
  }
  return (
    <>
      <h3>Part du gabarit publiée</h3>
      {published.map((share) => (
        <p key={share.team} className="analyse-note">
          <b>{share.team}</b> sur {share.games} parties profilées de ce build :{' '}
          {formatPublishedMethods(share.methods)}, autres {formatProfileNumber(share.others, 1)} %.
          Chiffres déclarés par le jar.
        </p>
      ))}
    </>
  );
};

export { TemplateShares };
