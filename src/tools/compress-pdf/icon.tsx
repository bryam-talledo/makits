import { FaceIcon, Eyes } from '../../shared/ui/FaceIcon';

/** Una hoja apretada por arriba y por abajo. */
export default function Icon() {
  return (
    <FaceIcon>
      <path d="M14 22h36v24H14z" />
      <path d="M9 12h46M9 56h46" stroke-width="5" />
      <Eyes x={32} y={31} />
      <path d="M27 41h10" stroke-width="2.4" />
    </FaceIcon>
  );
}
