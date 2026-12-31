import { FaceIcon, Eyes, Smile, Sheet } from '../../shared/ui/FaceIcon';

/** Una hoja que sale convertida en otra cosa. */
export default function Icon() {
  return (
    <FaceIcon>
      <Sheet x={8} y={8} w={34} h={48} />
      <Eyes x={24} y={27} />
      <Smile x={24} y={37} />
      <path d="M32 49h25M50 42l7 7-7 7" fill="none" stroke-width="4" />
    </FaceIcon>
  );
}
