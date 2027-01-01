import { Face, FaceIcon, Sheet } from '../../shared/ui/FaceIcon';

/** Una hoja que da la vuelta. */
export default function Icon() {
  return (
    <FaceIcon>
      <g transform="rotate(-13 27 38)">
        <Sheet x={9} y={15} w={36} fold="#fcab22" />
        <Face x={27} y={36} />
      </g>
      <path d="M34 3c13-1 23 8 24 20l5 0-9 11-9-11h5c-1-7-7-12-15-12z" fill="#9bc93a" />
    </FaceIcon>
  );
}
