import { FaceIcon, Eyes, Smile } from '../../shared/ui/FaceIcon';

/** Una llave. */
export default function Icon() {
  return (
    <FaceIcon>
      <path d="M34 29h26v10h-6v8h-8v-8H34z" />
      <circle cx="22" cy="34" r="18" />
      <Eyes x={22} y={31} />
      <Smile x={22} y={41} />
    </FaceIcon>
  );
}
