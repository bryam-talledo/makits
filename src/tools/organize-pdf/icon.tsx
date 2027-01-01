import { Face, FaceIcon, Sheet } from '../../shared/ui/FaceIcon';

/** Una hoja que sube o baja de sitio. */
export default function Icon() {
  return (
    <FaceIcon>
      <Sheet x={4} y={8} w={36} h={50} fold="#fcab22" />
      <Face x={22} y={30} />
      <path d="M52 5l9 11h-5v12h-8V16h-5z" fill="#9bc93a" />
      <path d="M52 61l9-11h-5V38h-8v12h-5z" fill="#ff7a62" />
    </FaceIcon>
  );
}
