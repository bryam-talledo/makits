import { Face, FaceIcon } from '../../shared/ui/FaceIcon';

/** La paleta de pintor. */
export default function Icon() {
  return (
    <FaceIcon>
      <path d="M32 6C15 6 4 19 4 34s12 25 27 25c7 0 9-4 7-9s0-9 7-9h7c6 0 8-4 8-10C60 17 48 6 32 6z" fill="#fbe0aa" />
      <path d="M9 45c5 7 13 11 22 11 5 0 7-2 5-6-6 3-19 3-27-5z" fill="#f0c981" stroke="none" />
      <circle cx="16" cy="25" r="5" fill="#ff7a62" stroke-width="2.6"/>
      <circle cx="31" cy="16" r="5" fill="#fcab22" stroke-width="2.6"/>
      <circle cx="46" cy="21" r="5" fill="#9bc93a" stroke-width="2.6"/>
      <circle cx="52" cy="33" r="5" fill="#9edcf2" stroke-width="2.6"/>
      <Face x={27} y={35} blush={false} />
    </FaceIcon>
  );
}
