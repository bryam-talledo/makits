import { lessMotion } from '../shared/motion';

const SPARKS = 8;

/** Chispas que salen del centro de `origin` y se borran solas. Solo se anima lo que no obliga a redibujar. */
export function burst(origin: HTMLElement) {
  if (lessMotion()) return;
  for (let index = 0; index < SPARKS; index++) {
    const spark = document.createElement('span');
    spark.className = 'spark';
    spark.setAttribute('aria-hidden', 'true');
    origin.append(spark);
    const angle = (index * 2 * Math.PI) / SPARKS;
    const away = `${(Math.cos(angle) * 1.75).toFixed(3)}rem ${(Math.sin(angle) * 1.75).toFixed(3)}rem`;
    void spark
      .animate([{ translate: '0 0', scale: 1, opacity: 1 }, { translate: away, scale: 0.3, opacity: 0 }], { duration: 450, easing: 'ease-out', fill: 'forwards' })
      .finished.then(() => spark.remove());
  }
}
