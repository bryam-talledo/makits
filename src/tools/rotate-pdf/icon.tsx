import { FaceIcon, Eyes, Smile, Sheet } from '../../shared/ui/FaceIcon';

/** Una hoja que da la vuelta. */
export default function Icon() {
  return (
    <FaceIcon>
      <g transform="rotate(-14 27 38)">
        <Sheet x={12} y={18} w={30} h={40} />
        <Eyes x={27} y={36} />
        <Smile x={27} y={46} />
      </g>
      <path d="M36 6c12 0 21 8 21 20M50 20l7 7 6-8" fill="none" stroke-width="4" />
    </FaceIcon>
  );
}
