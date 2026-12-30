/*
 * El movimiento de las escenas. Cada animación dura lo mismo que la fase y el
 * navegador la mueve sola, cuadro a cuadro, sin código por medio: al reloj solo
 * le toca ponerla en hora (useTimeline.ts).
 */
export type Animate = (scene: Element, duration: number) => Animation[];

/** El elemento de la escena marcado con `data-anim`. */
export const part = (scene: Element, name: string) => scene.querySelector<SVGElement>(`[data-anim="${name}"]`)!;

export const along = (element: Element, duration: number, frames: Keyframe[]) => element.animate(frames, { duration, fill: 'both' });

/** Se ve solo entre dos momentos de la fase, de 0 a 1. Cambia de golpe, sin fundidos. */
export function during(element: Element, duration: number, from: number, to = 1) {
  const frames: Keyframe[] = [{ offset: 0, opacity: from > 0 ? 0 : 1 }];
  if (from > 0) frames.push({ offset: from, opacity: 0 }, { offset: from, opacity: 1 });
  if (to < 1) frames.push({ offset: to, opacity: 1 }, { offset: to, opacity: 0 });
  frames.push({ offset: 1, opacity: to < 1 ? 0 : 1 });
  return along(element, duration, frames);
}

const STEPS = 240;

/** Un vehículo recorre el camino, mirando hacia donde va, y deja marcado lo que lleva andado. */
export function travel(scene: Element, duration: number) {
  const road = part(scene, 'road') as SVGPathElement;
  const length = road.getTotalLength();
  const frames = Array.from({ length: STEPS + 1 }, (_, step) => {
    const distance = (length * step) / STEPS;
    const from = road.getPointAtLength(Math.min(distance, length - 2));
    const to = road.getPointAtLength(Math.min(distance, length - 2) + 2);
    const at = road.getPointAtLength(distance);
    return { transform: `translate(${at.x}px, ${at.y}px) rotate(${(Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI}deg)` };
  });
  return [along(part(scene, 'vehicle'), duration, frames), along(part(scene, 'trail'), duration, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }])];
}
