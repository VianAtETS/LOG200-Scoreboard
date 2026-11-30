import { cn } from '@/lib/utils';
import type { FC, MouseEvent } from 'react';

type TeamChipsProps = {
  selected: string[];
  chipsLabel: string;
  color?: ((team: string) => string) | undefined;
  idle?: ((team: string) => boolean) | undefined;
  onRemove: (event: MouseEvent<HTMLButtonElement>) => void;
};

const TeamChips: FC<TeamChipsProps> = ({ selected, chipsLabel, color, idle, onRemove }) => (
  <ul id="chips" className="chips" aria-label={chipsLabel}>
    {selected.map((team) => {
      const quiet = idle?.(team) ?? false;
      return (
        <li
          key={team}
          className={cn('chip', quiet && 'idle')}
          title={quiet ? `${team} : aucune partie dans cette fenêtre` : team}
        >
          {color && (
            // oxlint-disable-next-line react-perf/jsx-no-new-object-as-prop -- A per-team native colour swatch does not benefit from memoization.
            <span className="chip-dot" aria-hidden="true" style={{ background: color(team) }} />
          )}
          <span>{team}</span>
          <button
            type="button"
            className="chip-remove"
            aria-label={`Retirer ${team}`}
            value={team}
            onClick={onRemove}
          >
            ×
          </button>
        </li>
      );
    })}
  </ul>
);

export { TeamChips };
