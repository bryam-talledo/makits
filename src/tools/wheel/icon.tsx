import { FaceIcon, Eyes, Smile } from '../../shared/ui/FaceIcon';

/** La ruleta, con su flecha. */
export default function Icon() {
  return (
    <FaceIcon>
      <circle cx="32" cy="35" r="24" />
      <path d="M32 35V11a24 24 0 0 1 21 12zM32 35l21 12a24 24 0 0 1-21 12zM32 35H8a24 24 0 0 1 3-12z" fill="#c9b3f7" stroke-width="2" />
      <Eyes x={32} y={33} />
      <Smile x={32} y={42} />
      <path d="M26 4h12l-6 11z" fill="#000" />
    </FaceIcon>
  );
}
