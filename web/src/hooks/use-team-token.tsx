import { useCallback, useState } from 'react';

// Partagé par la soumission et le profil ; oublié à la fermeture de l'onglet.
const KEY = 'team-token';

const read = (): string => {
  try {
    return sessionStorage.getItem(KEY) ?? '';
  } catch {
    return '';
  }
};

export const useTeamToken = (): readonly [string, (value: string) => void] => {
  const [token, setToken] = useState(read);
  const save = useCallback((value: string) => {
    setToken(value);
    try {
      if (value) {
        // The ladder API authenticates team actions via a Bearer token kept for the current tab session.
        // oxlint-disable-next-line react-doctor/auth-token-in-web-storage
        sessionStorage.setItem(KEY, value);
      } else {
        sessionStorage.removeItem(KEY);
      }
    } catch {
      // Stockage indisponible : le token vit le temps de la page.
    }
  }, []);
  return [token, save] as const;
};
