import { Eyes, FaceIcon, Smile } from '../../shared/ui/FaceIcon';

/** Una hoja partida en dos. */
export default function Icon() {
  return (
    <FaceIcon>
      <path d="M4 9h23l-7 11 9 11-9 11 7 9v5H8q-4 0-4-4z" fill="#fffdf7" />
      <path d="M37 9h19q4 0 4 4v38q0 4-4 4H35v-5l7-9-9-11 9-11z" fill="#fbe0aa" />
      <Eyes x={14} y={28} gap={9} r={3} />
      <Smile x={14} y={37} />
      <Eyes x={50} y={28} gap={9} r={3} />
      <Smile x={50} y={37} />
    </FaceIcon>
  );
}
