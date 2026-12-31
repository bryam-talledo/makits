import { FaceIcon, Eyes, Sheet } from '../../shared/ui/FaceIcon';

/** Una hoja con su número. */
export default function Icon() {
  return (
    <FaceIcon>
      <Sheet x={12} y={6} w={40} h={52} />
      <Eyes x={30} y={24} />
      <path d="M28 36l-3 15M39 36l-3 15M22 41h21M21 47h21" fill="none" />
    </FaceIcon>
  );
}
