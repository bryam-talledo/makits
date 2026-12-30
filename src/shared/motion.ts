/** Quien pide menos movimiento en su equipo no ve efectos. */
export const lessMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Se llama justo antes de quitar algo colocado en un punto: lo que se desvanece es una copia suya. */
export function fadeAway(elements: Iterable<HTMLElement>) {
  if (lessMotion()) return;
  for (const element of elements) {
    const ghost = element.cloneNode(true) as HTMLElement;
    ghost.inert = true;
    ghost.setAttribute('aria-hidden', 'true');
    element.after(ghost);
    void ghost.animate([{}, { opacity: 0, scale: 0.85 }], { duration: 200, easing: 'ease-in', fill: 'forwards' }).finished.then(() => ghost.remove());
  }
}
