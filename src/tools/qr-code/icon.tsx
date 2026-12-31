import { FaceIcon, Eyes, Smile } from '../../shared/ui/FaceIcon';

/** Las tres esquinas de un QR y, en la cuarta, la cara. */
export default function Icon() {
  return (
    <FaceIcon>
      <rect x="8" y="8" width="48" height="48" rx="10" />
      <path d="M15 15h10v10H15zM39 15h10v10H39zM15 39h10v10H15z" fill="#000" />
      <Eyes x={38} y={37} gap={10} r={4} />
      <Smile x={40} y={47} />
    </FaceIcon>
  );
}
