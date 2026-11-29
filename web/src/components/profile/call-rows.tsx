import type { TCallNode } from '@/lib/profile';
import type { TGameProfile } from '@/types/profile.types';
import type { CSSProperties, FC } from 'react';
import { CallRow } from './call-row';

type TDepthStyle = CSSProperties & { '--d': number };

const AUTO_OPEN_SHARE = 0.1;
const DEPTH_STYLES = new Map<number, TDepthStyle>();

const depthStyle = (depth: number): TDepthStyle => {
  let cached = DEPTH_STYLES.get(depth);
  if (!cached) {
    cached = { '--d': depth };
    DEPTH_STYLES.set(depth, cached);
  }
  return cached;
};

type CallRowsProps = {
  nodes: TCallNode[];
  hidden: number;
  depth: number;
  profile: TGameProfile;
};

// Les branches au-dessus de 10 % sont ouvertes au départ, comme dans isola.
const CallRows: FC<CallRowsProps> = ({ nodes, hidden, depth, profile }) => {
  const { samples } = profile.tree;
  const indent = depthStyle(depth);
  return (
    <>
      {nodes.map((node) =>
        node.kids.length > 0 ? (
          <details key={node.path} open={node.total >= samples * AUTO_OPEN_SHARE}>
            <summary className="prow" style={indent}>
              <CallRow node={node} profile={profile} />
            </summary>
            <CallRows nodes={node.kids} hidden={node.hidden} depth={depth + 1} profile={profile} />
          </details>
        ) : (
          <div key={node.path} className="prow leaf" style={indent}>
            <CallRow node={node} profile={profile} />
          </div>
        ),
      )}
      {hidden > 0 && (
        <div className="prow more" style={indent}>
          <span className="fn">
            {hidden} {hidden > 1 ? 'autres branches' : 'autre branche'} sous 0,5 %
          </span>
        </div>
      )}
    </>
  );
};

export { CallRows };
