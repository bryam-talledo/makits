import { FaceIcon, Eyes, Smile } from '../../shared/ui/FaceIcon';

/** Un dedo que toca la pantalla, con su aro. */
export default function Icon() {
  return (
    <FaceIcon>
      <ellipse cx="32" cy="50" rx="25" ry="10" fill="#c9b3f7" />
      <path d="M21 48V17a11 11 0 0 1 22 0v31q-11 7-22 0z" />
      <path d="M27 14q5-5 10 0" fill="none" stroke-width="2.4" />
      <Eyes x={32} y={28} />
      <Smile x={32} y={37} />
    </FaceIcon>
  );
}
