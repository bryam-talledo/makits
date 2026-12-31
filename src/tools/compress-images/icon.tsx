import { FaceIcon, Eyes } from '../../shared/ui/FaceIcon';

/** Una foto que baja de peso. */
export default function Icon() {
  return (
    <FaceIcon>
      <rect x="6" y="8" width="46" height="42" rx="6" />
      <path d="M10 45l9-12 6 7 5.4-5 9.6 10" fill="none" />
      <Eyes x={29} y={22} />
      <circle cx="47" cy="47" r="12" fill="#000" />
      <path d="M47 41v11M42 48l5 5 5-5" fill="none" stroke="#fff" />
    </FaceIcon>
  );
}
