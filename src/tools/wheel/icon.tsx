import { Face, FaceIcon } from '../../shared/ui/FaceIcon';

/** La ruleta, con su flecha. */
export default function Icon() {
  return (
    <FaceIcon>
      <circle cx="32" cy="35" r="26" fill="#fffdf7"/>
      <path d="M32 35V9a26 26 0 0 1 22.5 13z" fill="#ff7a62" stroke-width="2.4" />
      <path d="M32 35l22.5-13a26 26 0 0 1 0 26z" fill="#fcab22" stroke-width="2.4" />
      <path d="M32 35l22.5 13a26 26 0 0 1-22.5 13z" fill="#9bc93a" stroke-width="2.4" />
      <path d="M32 35v26a26 26 0 0 1-22.5-13z" fill="#9edcf2" stroke-width="2.4" />
      <path d="M32 35L9.5 48a26 26 0 0 1 0-26z" fill="#c9b3f7" stroke-width="2.4" />
      <path d="M32 35L9.5 22A26 26 0 0 1 32 9z" fill="#fbe0aa" stroke-width="2.4" />
      <circle cx="32" cy="35" r="26" fill="none"/>
      <circle cx="32" cy="35" r="14.5" fill="#fff"/>
      <Face x={32} y={32} gap={10} r={3.2} blush={false} />
      <path d="M25 3h14l-7 13z" fill="#ff7a62" />
    </FaceIcon>
  );
}
