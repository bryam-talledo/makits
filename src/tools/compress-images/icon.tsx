import { Box, Face, FaceIcon } from '../../shared/ui/FaceIcon';

/** Una foto que baja de peso. */
export default function Icon() {
  return (
    <FaceIcon>
      <Box x={4} y={7} w={50} h={44} r={7} fill="#9edcf2" shade="#6cc2e0" band={0} />
      <path d="M6 44l11 -13 8 8 8 -7 20 12v4q-1 2 -4 2h-38q-3 0 -4 -3z" fill="#9bc93a" stroke="none" />
      <path d="M6 44l11 -13 8 8 8 -7 20 12" fill="none" />
      <path d="M11 7h36q7 0 7 7v30q0 7 -7 7h-36q-7 0 -7 -7v-30q0 -7 7 -7z" fill="none" />
      <Face x={29} y={21} gap={12} mouth={false} />
      <circle cx="49" cy="48" r="11.5" fill="#fbe0aa" />
      <path d="M49 42v11M44 49l5 5 5-5" fill="none" stroke-width="3.4" />
    </FaceIcon>
  );
}
