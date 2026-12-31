import { FaceIcon, Eyes, Smile, Sheet } from '../../shared/ui/FaceIcon';

/** Una hoja que sube o baja de sitio. */
export default function Icon() {
  return (
    <FaceIcon>
      <Sheet x={6} y={10} w={34} h={46} />
      <Eyes x={22} y={30} />
      <Smile x={22} y={40} />
      <path d="M51 30V10M44 17l7-7 7 7M51 36v20M44 49l7 7 7-7" fill="none" stroke-width="4" />
    </FaceIcon>
  );
}
