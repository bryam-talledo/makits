import { FaceIcon, Eyes, Smile } from '../../shared/ui/FaceIcon';

/** Un candado. */
export default function Icon() {
  return (
    <FaceIcon>
      <path d="M20 30V20a12 12 0 0 1 24 0v10" fill="none" stroke-width="6" />
      <rect x="11" y="28" width="42" height="31" rx="8" />
      <Eyes x={32} y={40} />
      <Smile x={32} y={50} />
    </FaceIcon>
  );
}
