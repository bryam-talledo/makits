import { Box, Face, FaceIcon, Shine } from '../../shared/ui/FaceIcon';

/** Un candado. */
export default function Icon() {
  return (
    <FaceIcon>
      <path d="M19 30V19a13 13 0 0 1 26 0v11h-8V19a5 5 0 0 0-10 0v11z" fill="#fffdf7" />
      <Box x={8} y={27} w={48} h={34} r={9} fill="#fcab22" shade="#ec930f" band={6} />
      <Shine d="M14 38v-3q0-3 3-3h4" />
      <Face x={32} y={40} gap={13} />
    </FaceIcon>
  );
}
