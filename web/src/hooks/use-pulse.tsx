import type { TGameRow, TTimelineRow } from '@/types/games.types';
import type { TSummary } from '@/types/summary.types';
import { useState } from 'react';

type TPulseSource =
  | TSummary
  | Map<string, TGameRow[]>
  | readonly TTimelineRow[]
  | string
  | undefined;

// Compte les changements de `value` : pas à sa première valeur définie, ni quand `scope` change
// (une autre équipe, un autre tournoi). Le point du direct pulse à chaque nouveau compte.
const usePulse = (value: TPulseSource, scope: string | null = null): number => {
  const [seen, setSeen] = useState<{ value: TPulseSource; scope: string | null; count: number }>({
    value,
    scope,
    count: 0,
  });

  if (seen.value !== value || seen.scope !== scope) {
    const changed = seen.scope === scope && seen.value !== undefined && value !== undefined;
    setSeen({ value, scope, count: seen.count + (changed ? 1 : 0) });
  }

  return seen.count;
};

export { usePulse };
