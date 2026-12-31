import { FaceIcon, Eyes } from '../../shared/ui/FaceIcon';

/** Dos fotos que se juntan. */
export default function Icon() {
  return (
    <FaceIcon>
      <rect x="6" y="6" width="36" height="34" rx="5" transform="rotate(-8 24 23)" />
      <rect x="18" y="20" width="40" height="38" rx="5" />
      <path d="M22 53l8.4-12 5.6 7 5.04-5 8.96 10" fill="none" />
      <Eyes x={38} y={32} />
    </FaceIcon>
  );
}
