import { Eyes, Face, FaceIcon, Sheet } from '../../shared/ui/FaceIcon';

/** Dos hojas: una contenta y la otra con dudas. */
export default function Icon() {
  return (
    <FaceIcon>
      <Sheet x={3} y={12} w={27} h={42} fold="#9bc93a" />
      <Sheet x={34} y={12} w={27} h={42} fold="#ff7a62" />
      <Face x={16.5} y={32} gap={9.6} r={3.1} blush={false} />
      <Eyes x={47.5} y={32} gap={9.6} r={3.1} />
      <path d="M44 43q3.5-3.5 7 0" fill="none" stroke-width="2.8" />
    </FaceIcon>
  );
}
