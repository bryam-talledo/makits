import { FaceIcon, Eyes } from '../../shared/ui/FaceIcon';

/** Un gotero que toma un color. */
export default function Icon() {
  return (
    <FaceIcon>
      <g transform="rotate(45 32 32)">
        <rect x="23" y="1" width="18" height="17" rx="8" fill="#000" />
        <path d="M22 20h20v26l-7 11h-6l-7-11z" />
        <path d="M18 17h28v7H18z" />
      </g>
      <Eyes x={29} y={36} gap={10} r={4} />
      <circle cx="9" cy="56" r="5" fill="#9edcf2" stroke-width="2.4" />
    </FaceIcon>
  );
}
