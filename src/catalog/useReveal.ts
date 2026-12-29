import { useEffect } from 'preact/compat';
import { lessMotion } from '../shared/motion';

/** Entre una tarjeta y la siguiente de las que llegan a la vez. */
const STEP = 80;

/**
 * Las tarjetas que al abrir quedan más abajo de la pantalla aparecen al llegar a ellas, una sola
 * vez. Las que salen al filtrar o buscar se ven al instante.
 */
export function useReveal(selector: string) {
  useEffect(() => {
    if (lessMotion() || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver((entries) => {
      entries
        .filter((entry) => entry.isIntersecting)
        .forEach(({ target }, index) => {
          const card = target as HTMLElement;
          observer.unobserve(card);
          card.style.setProperty('--espera', `${Math.min(index, 4) * STEP}ms`);
          card.classList.replace('to-reveal', 'revealing');
          card.addEventListener('animationend', () => card.classList.remove('revealing'), { once: true });
        });
    });
    for (const card of document.querySelectorAll<HTMLElement>(selector)) {
      if (card.getBoundingClientRect().top < innerHeight) continue;
      card.classList.add('to-reveal');
      observer.observe(card);
    }
    return () => observer.disconnect();
  }, []);
}
