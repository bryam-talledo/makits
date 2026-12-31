import { FaceIcon, Eyes, Smile } from '../../shared/ui/FaceIcon';

/** Dos personas de mentira. */
export default function Icon() {
  return (
    <FaceIcon>
      <circle cx="43" cy="18" r="10" />
      <path d="M36 46c0-20 24-20 24 0z" />
      <circle cx="24" cy="24" r="15" />
      <path d="M6 58c0-22 36-22 36 0z" />
      <Eyes x={24} y={23} />
      <Smile x={24} y={31} />
    </FaceIcon>
  );
}
