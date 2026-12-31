import { FaceIcon, Eyes } from '../../shared/ui/FaceIcon';

/** Una hoja partida en dos. */
export default function Icon() {
  return (
    <FaceIcon>
      <path d="M8 10h19l-6 9 8 9-8 9 6 8v9H8z" />
      <path d="M37 10h19v44H35v-9l-6-8 8-9-8-9z" />
      <Eyes x={16.5} y={28} gap={7.4} r={3.3} />
      <Eyes x={46.5} y={28} gap={7.4} r={3.3} />
    </FaceIcon>
  );
}
