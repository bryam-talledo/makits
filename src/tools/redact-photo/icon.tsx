import { Box, Face, FaceIcon, Shine } from '../../shared/ui/FaceIcon';

/** Una foto con un dato tapado. */
export default function Icon() {
  return (
    <FaceIcon>
      <Box x={4} y={7} w={56} h={50} r={7} fill="#9edcf2" shade="#6cc2e0" band={0} />
      <path d="M6 50l12 -13 8 8 8 -7 23 12v4q-1 2 -4 2h-44q-3 0 -4 -3z" fill="#9bc93a" stroke="none" />
      <path d="M6 50l12 -13 8 8 8 -7 23 12" fill="none" />
      <path d="M11 7h42q7 0 7 7v36q0 7 -7 7h-42q-7 0 -7 -7v-36q0 -7 7 -7z" fill="none" />
      <Face x={32} y={21} gap={13} mouth={false} />
      <rect x="13" y="37" width="38" height="12" rx="4" fill="#000"/>
      <Shine d="M19 41h8" w={2.4} />
    </FaceIcon>
  );
}
