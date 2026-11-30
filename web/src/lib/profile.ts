// Arbre d'appels d'un profil (GET /api/games/{id}/profile), d'après treeRows et flatRows de l'arène
// isola de Justin Pagès (gitlab.com/justin-pages/isola).

export type TCallNode = {
  // `Classe.méthode`.
  name: string;
  // Chemin depuis la racine, `A.f>B.g` : identifie le nœud.
  path: string;
  // Échantillons où elle est en haut de la pile, et où elle est dans la pile.
  self: number;
  total: number;
  kids: TCallNode[];
  // Branches filles regroupées, sous 0,5 % des échantillons.
  hidden: number;
};

const MIN_VISIBLE_SHARE = 0.005;
const TOP_METHOD_LIMIT = 20;

export const formatProfileNumber = (value: number, digits = 0): string =>
  value.toLocaleString('fr-CA', { maximumFractionDigits: digits });

export const formatProfilePercent = (count: number, total: number, digits = 1): string =>
  `${formatProfileNumber(total ? (100 * count) / total : 0, digits)} %`;

// La racine (sans nom) de l'arbre des chemins `A.f>B.g` → échantillons dont c'est la pile.
export function callTree(paths: Record<string, number>, samples: number): TCallNode {
  type TBuild = { self: number; total: number; kids: Map<string, TBuild> };
  const root: TBuild = { self: 0, total: 0, kids: new Map() };
  for (const [path, count] of Object.entries(paths)) {
    let node = root;
    for (const name of path.split('>')) {
      let child = node.kids.get(name);
      if (!child) {
        child = { self: 0, total: 0, kids: new Map() };
        node.kids.set(name, child);
      }
      node = child;
      node.total += count;
    }
    node.self += count;
  }
  const small = samples * MIN_VISIBLE_SHARE;
  const done = (name: string, path: string, node: TBuild): TCallNode => {
    const kids = [...node.kids].toSorted((left, right) => right[1].total - left[1].total);
    const big = kids.filter(([, kid]) => kid.total >= small);
    return {
      name,
      path,
      self: node.self,
      total: node.total,
      kids: big.map(([kid, child]) => done(kid, path ? `${path}>${kid}` : kid, child)),
      hidden: kids.length - big.length,
    };
  };
  return done('', '', root);
}

// Les 20 méthodes au plus de temps propre, en feuilles.
export function topMethods(methods: Record<string, [number, number]>): TCallNode[] {
  return Object.entries(methods)
    .toSorted((left, right) => right[1][0] - left[1][0])
    .slice(0, TOP_METHOD_LIMIT)
    .map(([name, [self, total]]) => ({ name, path: name, self, total, kids: [], hidden: 0 }));
}
