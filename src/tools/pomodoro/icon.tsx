import { FaceIcon, Eyes, Smile } from '../../shared/ui/FaceIcon';

/** Un tomate. */
export default function Icon() {
  return (
    <FaceIcon>
      <circle cx="32" cy="37" r="22" fill="#ff7a62" />
      <path d="M32 17l-10-6 10 1 2-8 3 8 9-1-9 6z" fill="#7fbf4a" stroke-width="2" />
      <Eyes x={32} y={34} />
      <Smile x={32} y={45} />
    </FaceIcon>
  );
}
