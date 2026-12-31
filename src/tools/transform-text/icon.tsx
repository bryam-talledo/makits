import { FaceIcon, Eyes, Smile } from '../../shared/ui/FaceIcon';

/** Una A mayúscula y una a minúscula. */
export default function Icon() {
  return (
    <FaceIcon>
      <path d="M3 54L18 8h10l15 46H32l-2-9H16l-2 9z" />
      <circle cx="47" cy="43" r="13" />
      <path d="M61 30v26" stroke-width="4" />
      <Eyes x={23} y={33} gap={8} r={3.6} />
      <Eyes x={47} y={40} gap={9} r={3.8} />
      <Smile x={47} y={49} />
    </FaceIcon>
  );
}
