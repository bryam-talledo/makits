import { FaceIcon, Eyes, Smile } from '../../shared/ui/FaceIcon';

/** La paleta de pintor. */
export default function Icon() {
  return (
    <FaceIcon>
      <path d="M32 7C16 7 6 19 6 33s11 24 25 24c6 0 8-4 6-8s0-8 6-8h7c5 0 8-4 8-10C58 17 47 7 32 7z" />
      <circle cx="18" cy="25" r="4.5" fill="#ff9d87" stroke-width="2" />
      <circle cx="32" cy="17" r="4.5" fill="#ffc933" stroke-width="2" />
      <circle cx="46" cy="24" r="4.5" fill="#9edcf2" stroke-width="2" />
      <Eyes x={27} y={35} />
      <Smile x={27} y={45} />
    </FaceIcon>
  );
}
