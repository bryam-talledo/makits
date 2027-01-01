import { Face, FaceIcon, Shine } from '../../shared/ui/FaceIcon';

/** La marca de un mapa, que se quita: la foto ya no dice dónde fue. */
export default function Icon() {
  return (
    <FaceIcon>
      <path d="M29 61C17 47 9 37 9 25a20 20 0 0 1 40 0c0 12-8 22-20 36z" fill="#e0523c" stroke="none" />
      <path d="M29 55C19 43 12 34 12 25a17 17 0 0 1 34 0c0 9-7 18-17 30z" fill="#ff7a62" stroke="none" />
      <path d="M29 61C17 47 9 37 9 25a20 20 0 0 1 40 0c0 12-8 22-20 36z" fill="none" />
      <Shine d="M17 20q2-6 8-8" />
      <Face x={29} y={25} />
      <circle cx="49" cy="48" r="11.5" fill="#fff" />
      <path d="M45 44l8 8M53 44l-8 8" fill="none" stroke-width="3.4" />
    </FaceIcon>
  );
}
