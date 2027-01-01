import { Ball, Face, FaceIcon, Shine } from '../../shared/ui/FaceIcon';

/** Un tomate. */
export default function Icon() {
  return (
    <FaceIcon>
      <Ball x={32} y={36} r={24} fill="#ff7a62" shade="#e0523c" />
      <Shine d="M15 31q2-9 10-12" />
      <path d="M32 15l-12-6 12 1 2-8 4 8 11-1-11 7z" fill="#9bc93a" stroke-width="2.8" />
      <Face x={32} y={34} gap={13} />
    </FaceIcon>
  );
}
