import { FaceIcon, Eyes } from '../../shared/ui/FaceIcon';

/** Un globo con renglones: las palabras. */
export default function Icon() {
  return (
    <FaceIcon>
      <path d="M8 12h48v32H30L18 56V44H8z" />
      <Eyes x={32} y={24} />
      <path d="M18 36h28" stroke-dasharray="7 5" />
    </FaceIcon>
  );
}
