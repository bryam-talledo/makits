import { FaceIcon, Eyes } from '../../shared/ui/FaceIcon';

/** Una foto con un dato tapado. */
export default function Icon() {
  return (
    <FaceIcon>
      <rect x="7" y="9" width="50" height="46" rx="7" />
      <Eyes x={32} y={24} gap={13} r={5} />
      <rect x="14" y="36" width="36" height="11" rx="3" fill="#000" />
    </FaceIcon>
  );
}
