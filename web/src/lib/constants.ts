// Valeur des listes "Toutes" et "Tout".
export const GLOBAL = '';

// Fenêtres des graphes en ms ; une valeur absente vaut "Tout".
export const WINDOWS = { '1h': 36e5, '24h': 864e5, '7j': 6048e5 } as const;
export type TWindowKey = keyof typeof WINDOWS;
export type TWindow = TWindowKey | typeof GLOBAL;

export const WINDOW_OPTIONS = [
  { value: '1h', label: '1 h' },
  { value: '24h', label: '24 h' },
  { value: '7j', label: '7 j' },
  { value: GLOBAL, label: 'Tout' },
];

const isWindowKey = (value: string | null): value is TWindowKey =>
  value !== null && Object.hasOwn(WINDOWS, value);

export const windowOf = (value: string | null): TWindow => (isWindowKey(value) ? value : GLOBAL);
