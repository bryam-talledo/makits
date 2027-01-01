import { Face, FaceIcon, Sheet } from '../../shared/ui/FaceIcon';

/** Una hoja que se firma. */
export default function Icon() {
  return (
    <FaceIcon>
      <Sheet x={5} y={4} w={42} h={56} />
      <Face x={25} y={20} />
      <path d="M12 48c5-12 8-12 8-3s5 2 8-2 3 6 10 2" fill="none" />
      <path d="M50 20l11 7-12 20-11 6 0-13z" fill="#fcab22" />
      <path d="M38 40l11 7-11 6z" fill="#fbe0aa" />
    </FaceIcon>
  );
}
