import { Face, FaceIcon, Shine } from '../../shared/ui/FaceIcon';

/** Un globo con renglones: las palabras. */
export default function Icon() {
  return (
    <FaceIcon>
      <path d="M13 8h38q9 0 9 9v22q0 9-9 9H32L17 60V48h-4q-9 0-9-9V17q0-9 9-9z" fill="#a98fe8" stroke="none" />
      <path d="M13 8h38q9 0 9 9v18q0 8-9 8H13q-9 0-9-8V17q0-9 9-9z" fill="#c9b3f7" stroke="none" />
      <path d="M13 8h38q9 0 9 9v22q0 9-9 9H32L17 60V48h-4q-9 0-9-9V17q0-9 9-9z" fill="none" />
      <Shine d="M11 20q0-6 7-6h5" />
      <Face x={32} y={22} gap={13} mouth={false} />
      <path d="M18 36h28" fill="none" stroke-width="3.6" stroke-dasharray="7 5" />
    </FaceIcon>
  );
}
