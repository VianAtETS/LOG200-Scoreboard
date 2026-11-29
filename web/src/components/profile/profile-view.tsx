import { describe } from '@/lib/analysis';
import { callTree, formatProfileNumber, formatProfilePercent, topMethods } from '@/lib/profile';
import type { TGameProfile } from '@/types/profile.types';
import { useCallback, useState } from 'react';
import type { ChangeEvent, FC } from 'react';
import { CallRows } from './call-rows';

const VIEW_OPTIONS = [
  { value: 'tree', label: 'Arbre' },
  { value: 'flat', label: 'Liste' },
] as const;

const ProfileView: FC<{ profile: TGameProfile }> = ({ profile }) => {
  const [flat, setFlat] = useState(false);
  const handleViewChange = useCallback((event: ChangeEvent<HTMLInputElement>): void => {
    setFlat(event.target.value === 'flat');
  }, []);
  const { tree, arena } = profile;
  const root = callTree(tree.paths, tree.samples);
  const depth = describe(
    arena.flatMap((entry) => (entry.depth === undefined ? [] : [entry.depth])),
  );
  return (
    <>
      <ul className="profile-facts">
        <li>
          Côté {profile.color === 'red' ? 'rouge' : 'noir'}, build <code>{profile.build}</code> :{' '}
          {profile.moves} coups, {profile.turns} segments de calcul.
        </li>
        <li>
          {formatProfileNumber(tree.samples)} échantillons,{' '}
          {formatProfileNumber(tree.sampled_ms / 1000, 1)} s de calcul vus sur{' '}
          {formatProfileNumber(tree.think_ms / 1000, 1)} s de réflexion.
        </li>
        {tree.doubtful && (
          <li className="profile-doubtful" role="note">
            Détection douteuse : le profileur n&apos;a vu que{' '}
            {formatProfilePercent(tree.sampled_ms, tree.think_ms, 0)} du temps de réflexion. Un
            thread qui lit la socket à part ou des threads virtuels lui échappent.
          </li>
        )}
        <li>
          Pile la plus profonde : {tree.rec} appels récursifs. Coût de l&apos;échantillonnage :{' '}
          {formatProfileNumber(profile.overhead_ms)} ms,{' '}
          {formatProfilePercent(profile.overhead_ms, tree.think_ms)} du temps de réflexion.
        </li>
        {depth && (
          <li>
            Lignes ARENA de votre jar : profondeur moyenne {formatProfileNumber(depth.mean, 1)},
            maximale {depth.max}, sur {depth.n} coups.
          </li>
        )}
      </ul>
      {tree.samples > 0 && (
        <>
          <div className="elo-window" role="radiogroup" aria-label="Vue du profil">
            {VIEW_OPTIONS.map((option) => (
              <label key={option.value}>
                <input
                  type="radio"
                  name="profile-view"
                  value={option.value}
                  checked={flat === (option.value === 'flat')}
                  onChange={handleViewChange}
                />
                <span>{option.label}</span>
              </label>
            ))}
          </div>
          <div
            className="ptree"
            // Expandable call tree uses <details>/<summary> rows, which cannot live inside a native <table>.
            // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
            role="table"
            aria-label="Temps par méthode"
          >
            <div
              className="prow head"
              // Header row aligns with <details>/<summary> grid rows instead of native <tr>.
              // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
              role="row"
            >
              <span className="fn" title="Classe.méthode">
                Méthode
              </span>
              <span title="Échantillons où elle est en haut de la pile">Propre</span>
              <span aria-hidden="true" />
              <span title="Échantillons où elle est dans la pile">Total</span>
              <span title="Temps total moyen par coup">ms/coup</span>
            </div>
            {flat ? (
              <CallRows nodes={topMethods(tree.methods)} hidden={0} depth={0} profile={profile} />
            ) : (
              <CallRows nodes={root.kids} hidden={root.hidden} depth={0} profile={profile} />
            )}
          </div>
          <p className="analyse-note">
            {flat
              ? 'Les 20 méthodes au plus de temps propre.'
              : 'Récursion repliée par le profileur ; la barre claire compte les appels, la foncée le temps propre.'}
          </p>
        </>
      )}
    </>
  );
};

export { ProfileView };
