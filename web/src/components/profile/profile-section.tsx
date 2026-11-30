// Section Profil de la page Analyse : le profil du jar de l'équipe du token dans la partie, ses choix de
// profilage, et la part du gabarit que les équipes de la partie publient. Le token reste dans l'onglet.

import { queryKeys } from '@/dao/hooks/query-keys';
import { getProfile } from '@/dao/scoreboard.repository';
import { useTeamToken } from '@/hooks/use-team-token';
import type { TGame } from '@/types/games.types';
import { useQuery } from '@tanstack/react-query';
import { useCallback, useState } from 'react';
import type { ChangeEvent, FC, SubmitEvent } from 'react';
import { ProfileSettings } from './profile-settings';
import { TemplateShares } from './profile-template-shares';
import { ProfileView } from './profile-view';

const ProfileSection: FC<{ game: TGame }> = ({ game }) => {
  const [token, setToken] = useTeamToken();
  const [draft, setDraft] = useState('');
  const {
    data: profileData,
    error: profileError,
    isPending: isProfilePending,
  } = useQuery({
    queryKey: [queryKeys.profile, game.id, token],
    queryFn: async () => getProfile(game.id, token),
    enabled: Boolean(token),
    retry: false,
  });

  const handleSubmit = useCallback(
    (event: SubmitEvent): void => {
      event.preventDefault();
      setToken(draft.trim());
      setDraft('');
    },
    [draft, setToken],
  );
  const handleForgetToken = useCallback((): void => {
    setToken('');
  }, [setToken]);
  const handleDraftChange = useCallback((event: ChangeEvent<HTMLInputElement>): void => {
    setDraft(event.target.value);
  }, []);

  let statusMessage: string | null = null;
  if (isProfilePending) {
    statusMessage = 'Chargement du profil…';
  } else if (profileError) {
    statusMessage = `Profil indisponible : ${profileError.message}`;
  } else if (profileData === null) {
    statusMessage =
      "Aucun profil de votre équipe dans cette partie : elle ne l'a pas jouée, ou son jar n'était pas profilé.";
  }

  return (
    <section className="section analyse-profile" aria-labelledby="profile-title">
      <h2 id="profile-title">Profil</h2>
      {token ? (
        <>
          <p className="analyse-note">
            {statusMessage}{' '}
            <button type="button" className="link" onClick={handleForgetToken}>
              Oublier le token
            </button>
          </p>
          {profileData && <ProfileView profile={profileData} />}
          {!profileError && <ProfileSettings token={token} />}
        </>
      ) : (
        <form className="profile-form" onSubmit={handleSubmit}>
          <label className="field" htmlFor="profile-token">
            <span>
              Token de l&apos;équipe : votre profil dans cette partie, s&apos;il existe. Il reste
              dans cet onglet.
            </span>
            <input
              id="profile-token"
              name="token"
              type="password"
              autoComplete="off"
              spellCheck={false}
              required
              value={draft}
              onChange={handleDraftChange}
            />
          </label>
          <button className="primary" type="submit">
            Voir mon profil
          </button>
        </form>
      )}
      <TemplateShares game={game} />
    </section>
  );
};

export { ProfileSection };
