import { Face, FaceIcon, Sheet } from '../../shared/ui/FaceIcon';

/** Una hoja que sale convertida en otra cosa. */
export default function Icon() {
  return (
    <FaceIcon>
      <Sheet x={6} y={6} w={38} h={52} fold="#fcab22" />
      <Face x={23} y={27} />
      <path d="M33 45h14v-7l14 11-14 11v-7H33z" fill="#9bc93a" />
    </FaceIcon>
  );
}
