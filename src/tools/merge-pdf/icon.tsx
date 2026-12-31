import { FaceIcon, Eyes, Smile, Sheet } from '../../shared/ui/FaceIcon';

/** Dos hojas que quedan en una. */
export default function Icon() {
  return (
    <FaceIcon>
      <Sheet x={8} y={6} />
      <Sheet x={24} y={18} h={40} />
      <Eyes x={39} y={37} />
      <Smile x={39} y={47} />
    </FaceIcon>
  );
}
