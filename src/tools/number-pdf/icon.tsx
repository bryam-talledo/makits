import { Face, FaceIcon, Sheet } from '../../shared/ui/FaceIcon';

/** Una hoja con su número. */
export default function Icon() {
  return (
    <FaceIcon>
      <Sheet x={10} y={4} w={44} h={56} />
      <Face x={30} y={22} />
      <path d="M28 38l-3 14M39 38l-3 14M22 42h21M21 49h21" fill="none" stroke-width="3.4" />
    </FaceIcon>
  );
}
