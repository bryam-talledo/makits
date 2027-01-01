import { Box, Face, FaceIcon } from '../../shared/ui/FaceIcon';

/** Dos fotos que se juntan. */
export default function Icon() {
  return (
    <FaceIcon>
      <Box x={5} y={5} w={36} h={34} r={6} fill="#fcab22" shade="#ec930f" band={0} transform="rotate(-9 23 22)" />
      <Box x={17} y={20} w={43} h={39} r={7} fill="#9edcf2" shade="#6cc2e0" band={0} />
      <path d="M19 52l9 -13 6 8 6 -7 17 12v4q-1 2 -4 2h-31q-3 0 -4 -3z" fill="#9bc93a" stroke="none" />
      <path d="M19 52l9 -13 6 8 6 -7 17 12" fill="none" />
      <path d="M24 20h29q7 0 7 7v25q0 7 -7 7h-29q-7 0 -7 -7v-25q0 -7 7 -7z" fill="none" />
      <Face x={38.5} y={31} gap={12} mouth={false} />
    </FaceIcon>
  );
}
