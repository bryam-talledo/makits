import { FaceIcon, Eyes, Sheet } from '../../shared/ui/FaceIcon';

/** Una hoja que se firma. */
export default function Icon() {
  return (
    <FaceIcon>
      <Sheet x={8} y={6} w={38} h={52} />
      <Eyes x={25} y={22} />
      <path d="M14 47c5-12 8-12 8-3s5 2 8-2 3 6 10 2" fill="none" />
      <path d="M50 22l9 6-12 19-9 4 0-10z" fill="#c9b3f7" />
    </FaceIcon>
  );
}
