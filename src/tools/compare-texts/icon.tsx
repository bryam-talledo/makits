import { FaceIcon, Eyes, Smile, Sheet } from '../../shared/ui/FaceIcon';

/** Dos hojas: una contenta y la otra con dudas. */
export default function Icon() {
  return (
    <FaceIcon>
      <Sheet x={6} y={14} w={24} h={36} />
      <Sheet x={34} y={14} w={24} h={36} />
      <Eyes x={17} y={31} gap={9} r={3.8} />
      <Eyes x={46} y={31} gap={9} r={3.8} />
      <Smile x={17} y={40} />
      <path d="M42 42q4-4 8 0" fill="none" stroke-width="2.4" />
    </FaceIcon>
  );
}
