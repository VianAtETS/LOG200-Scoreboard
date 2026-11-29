import { formatProfileNumber, formatProfilePercent } from '@/lib/profile';
import type { TCallNode } from '@/lib/profile';
import type { TColor } from '@/types/games.types';
import type { TGameProfile } from '@/types/profile.types';
import type { FC } from 'react';
import { MethodName } from './method-name';

const BAR: Record<TColor, string> = { red: 'var(--color-pawn-red)', black: 'var(--color-text)' };

type CallRowProps = {
  node: TCallNode;
  profile: TGameProfile;
};

const CallRow: FC<CallRowProps> = ({ node, profile }) => {
  const { samples, sampled_ms } = profile.tree;
  return (
    <>
      <span className="fn" title={node.name}>
        <MethodName name={node.name} />
      </span>
      <span>{formatProfilePercent(node.self, samples)}</span>
      <span className="pbar">
        <i
          // oxlint-disable-next-line react-perf/jsx-no-new-object-as-prop -- Native bar width varies per call node.
          style={{
            width: `${(100 * node.total) / samples}%`,
            background: `color-mix(in srgb, ${BAR[profile.color]} 35%, transparent)`,
          }}
        >
          <b
            // oxlint-disable-next-line react-perf/jsx-no-new-object-as-prop -- Native bar width varies per call node.
            style={{
              width: `${node.total ? (100 * node.self) / node.total : 0}%`,
              background: BAR[profile.color],
            }}
          />
        </i>
      </span>
      <span>{formatProfilePercent(node.total, samples, 0)}</span>
      <span>
        {profile.moves
          ? formatProfileNumber((node.total / samples) * (sampled_ms / profile.moves))
          : '–'}
      </span>
    </>
  );
};

export { CallRow };
