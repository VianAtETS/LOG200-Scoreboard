import { queryKeys } from '@/dao/hooks/query-keys';
import { deleteProfiles, getProfiling, putProfiling } from '@/dao/scoreboard.repository';
import type { TProfiling } from '@/types/profile.types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import type { ChangeEvent, FC } from 'react';

// Profiler le jar actif, publier sa part du gabarit, effacer les profils.
const ProfileSettings: FC<{ token: string }> = ({ token }) => {
  const client = useQueryClient();
  const key = [queryKeys.profiling, token];
  const { data: state, error } = useQuery({
    queryKey: key,
    queryFn: async () => getProfiling(token),
    retry: false,
  });
  const {
    mutate: updateProfiling,
    error: changeError,
    isPending: isChanging,
  } = useMutation({
    mutationFn: async (choice: Omit<TProfiling, 'build'>) => putProfiling(token, choice),
    onSuccess: (next) => {
      client.setQueryData(key, next);
      void client.invalidateQueries({ queryKey: [queryKeys.templateShare] });
    },
  });
  const {
    mutate: eraseProfiles,
    error: eraseError,
    isPending: isErasing,
    data: eraseData,
  } = useMutation({
    mutationFn: async () => deleteProfiles(token),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: [queryKeys.profile] });
      void client.invalidateQueries({ queryKey: [queryKeys.templateShare] });
    },
  });
  const handlePrivateChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>): void => {
      updateProfiling({ private: event.target.checked, public: false });
    },
    [updateProfiling],
  );
  const handlePublicChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>): void => {
      updateProfiling({ private: true, public: event.target.checked });
    },
    [updateProfiling],
  );
  const handleEraseClick = useCallback((): void => {
    // Destructive profile erasure uses a native confirmation prompt to match existing behavior.
    // oxlint-disable-next-line eslint/no-alert
    if (globalThis.confirm("Effacer tous les profils de l'équipe, part publiée comprise ?")) {
      eraseProfiles();
    }
  }, [eraseProfiles]);
  const failure = error ?? changeError ?? eraseError;

  if (state === null) {
    return <p className="analyse-note">Aucun jar actif : soumettez un jar pour le profiler.</p>;
  }
  return (
    <div className="profile-settings">
      {state && (
        <fieldset disabled={isChanging}>
          <legend>
            Build actif <code>{state.build}</code>
          </legend>
          <label>
            <input type="checkbox" checked={state.private} onChange={handlePrivateChange} />{' '}
            Profiler ses parties du ladder (+5 % de temps par coup, jamais en tournoi)
          </label>
          <label>
            <input
              type="checkbox"
              checked={state.public}
              disabled={!state.private}
              onChange={handlePublicChange}
            />{' '}
            Publier la part du gabarit : temps dans le code de départ du cours, sans arbre ni
            profondeur
          </label>
        </fieldset>
      )}
      <button type="button" disabled={isErasing} onClick={handleEraseClick}>
        Effacer tous nos profils
      </button>
      {eraseData && <output> {eraseData.deleted} profils effacés.</output>}
      {failure && (
        <p className="submit-status" data-state="error" role="alert">
          {failure.message}
        </p>
      )}
    </div>
  );
};

export { ProfileSettings };
