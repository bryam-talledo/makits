import { Face, FaceIcon, Sheet } from '../../shared/ui/FaceIcon';

/** Dos hojas que quedan en una. */
export default function Icon() {
  return (
    <FaceIcon>
      <Sheet x={5} y={4} w={32} h={42} fold="#fcab22" fill="#fbe0aa" shade="#f0c981" />
      <Sheet x={23} y={15} w={36} />
      <Face x={40} y={37} />
    </FaceIcon>
  );
}
