import { Ball, Eyes, Face, FaceIcon } from '../../shared/ui/FaceIcon';

/** Una A mayúscula y una a minúscula. */
export default function Icon() {
  return (
    <FaceIcon>
      <path d="M2 56L16 6h13l16 50H33l-3-10H16l-3 10z" fill="#fcab22" />
      <Ball x={47} y={43} r={15} fill="#9edcf2" shade="#6cc2e0" />
      <path d="M62 28v30" fill="none" stroke-width="4.5" />
      <Eyes x={22.5} y={32} gap={8.6} r={3} />
      <Face x={46} y={39} gap={10} r={3.2} />
    </FaceIcon>
  );
}
