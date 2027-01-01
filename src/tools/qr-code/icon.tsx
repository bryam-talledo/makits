import { Box, Face, FaceIcon } from '../../shared/ui/FaceIcon';

/** Las tres esquinas de un QR y, en la cuarta, la cara. */
export default function Icon() {
  return (
    <FaceIcon>
      <Box x={5} y={5} w={54} h={54} r={11} fill="#fffdf7" shade="#e9e2d0" band={6} />
      <rect x="11" y="11" width="14" height="14" rx="4" fill="#c9b3f7"/>
      <rect x="15.5" y="15.5" width="5" height="5" rx="1.5" fill="#000" stroke="none"/>
      <rect x="39" y="11" width="14" height="14" rx="4" fill="#fcab22"/>
      <rect x="43.5" y="15.5" width="5" height="5" rx="1.5" fill="#000" stroke="none"/>
      <rect x="11" y="39" width="14" height="14" rx="4" fill="#9bc93a"/>
      <rect x="15.5" y="43.5" width="5" height="5" rx="1.5" fill="#000" stroke="none"/>
      <Face x={44} y={37} gap={9} r={3} blush={false} />
    </FaceIcon>
  );
}
