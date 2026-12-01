import { MoonIcon, SunIcon } from '@/components/icons/icons';
import { useCallback, useState } from 'react';
import type { FC } from 'react';

const root = document.documentElement;

const ThemeToggle: FC = () => {
  const [dark, setDark] = useState(root.dataset['theme'] === 'dark');
  const label = dark ? 'Passer au thème clair' : 'Passer au thème sombre';
  const toggle = useCallback((): void => {
    const next = dark ? 'light' : 'dark';
    root.dataset['theme'] = next;
    localStorage.setItem('theme', next);
    setDark(!dark);
  }, [dark]);

  return (
    <button
      className="theme-toggle"
      type="button"
      aria-label={label}
      title={label}
      onClick={toggle}
    >
      {dark ? <SunIcon /> : <MoonIcon />}
    </button>
  );
};

export { ThemeToggle };
