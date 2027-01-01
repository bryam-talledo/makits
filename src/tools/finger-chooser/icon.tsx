import { Face, FaceIcon } from '../../shared/ui/FaceIcon';

/** Un dedo que toca la pantalla, con su aro. */
export default function Icon() {
  return (
    <FaceIcon>
      <path d="M7 50a25 10 0 1 0 50 0a25 10 0 1 0 -50 0z" fill="#c9b3f7" />
      <path d="M20 49V17a12 12 0 0 1 24 0v32q-12 7-24 0z" fill="#fbe0aa" />
      <path d="M38 10q4 3 4 9v28q-2 2-5 3V19q0-6-3-10z" fill="#f0c981" stroke="none" />
      <path d="M20 49V17a12 12 0 0 1 24 0v32q-12 7-24 0z" fill="none" />
      <path d="M26 15q0-7 6-7t6 7q-6 3-12 0z" fill="#fffdf7" stroke-width="2.4" />
      <Face x={31} y={29} gap={10} r={3.4} />
    </FaceIcon>
  );
}
