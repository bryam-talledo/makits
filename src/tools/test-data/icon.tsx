import { Ball, Face, FaceIcon } from '../../shared/ui/FaceIcon';

/** Dos personas de mentira. */
export default function Icon() {
  return (
    <FaceIcon>
      <Ball x={45} y={18} r={11} fill="#9edcf2" shade="#6cc2e0" />
      <path d="M34 49c0-23 28-23 28 0z" fill="#9edcf2" />
      <Ball x={23} y={24} r={16} fill="#fbe0aa" shade="#f0c981" />
      <path d="M3 60c0-25 41-25 41 0z" fill="#c9b3f7" />
      <Face x={23} y={23} gap={10} r={3.4} />
    </FaceIcon>
  );
}
