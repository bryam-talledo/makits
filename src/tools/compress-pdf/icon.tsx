import { Box, Face, FaceIcon } from '../../shared/ui/FaceIcon';

/** Una hoja apretada por arriba y por abajo. */
export default function Icon() {
  return (
    <FaceIcon>
      <Box x={9} y={19} w={46} h={30} r={5} fill="#fffdf7" shade="#e9e2d0" band={6} />
      <Box x={6} y={6} w={52} h={8} r={4} fill="#c9b3f7" shade="#a98fe8" band={3} />
      <Box x={6} y={52} w={52} h={8} r={4} fill="#c9b3f7" shade="#a98fe8" band={3} />
      <Face x={32} y={30} />
    </FaceIcon>
  );
}
