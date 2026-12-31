import { FaceIcon, Eyes, Smile } from '../../shared/ui/FaceIcon';

/** La marca de un mapa, que se quita: la foto ya no dice dónde fue. */
export default function Icon() {
  return (
    <FaceIcon>
      <path d="M32 60C20 46 13 36 13 25a19 19 0 0 1 38 0c0 11-7 21-19 35z" />
      <Eyes x={32} y={22} />
      <Smile x={32} y={32} />
      <circle cx="47" cy="47" r="12" fill="#000" />
      <path d="M43 43l8 8M51 43l-8 8" stroke="#fff" />
    </FaceIcon>
  );
}
