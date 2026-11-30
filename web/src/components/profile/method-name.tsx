import type { FC } from 'react';

type MethodNameProps = {
  name: string;
};

// `Classe.` en petit, `méthode` en gras.
const MethodName: FC<MethodNameProps> = ({ name }) => {
  const dot = name.lastIndexOf('.') + 1;
  return (
    <>
      <small>{name.slice(0, dot)}</small>
      <b>{name.slice(dot)}</b>
    </>
  );
};

export { MethodName };
