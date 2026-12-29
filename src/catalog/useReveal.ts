import { useEffect } from 'preact/compat';
import { lessMotion } from '../shared/motion';

/** Entre una tarjeta y la siguiente de las que llegan a la vez. */
const STEP = 80;
/** Lo que tapan arriba los filtros pegados: una tarjeta detrás de ellos cuenta como fuera. */
const COVERED = '-64px 0px 0px';

/**
 * Las tarjetas aparecen cada vez que entran en la pantalla, al bajar y al subir: al salir se
 * esconden y vuelven desde el borde por el que entran. `list` cambia cuando cambian las tarjetas.
 */
export function useReveal(selector: string, list: string) {
  useEffect(() => {
    if (lessMotion() || !('IntersectionObserver' in window)) return;
    const cards = [...document.querySelectorAll<HTMLElement>(selector)];
    // La tarjeta (li) se queda quieta y se mueve lo de dentro: si se moviera ella, cruzaría el borde y volvería a esconderse.
    const settle = ({ currentTarget }: Event) => (currentTarget as HTMLElement).classList.remove('revealing');
    const observer = new IntersectionObserver((entries) => {
      let arrived = 0;
      for (const { target, isIntersecting, boundingClientRect } of entries) {
        const card = target as HTMLElement;
        if (!isIntersecting) {
          card.classList.remove('revealing');
          card.classList.add('to-reveal');
        } else if (card.classList.contains('to-reveal')) {
          // Se decide al entrar: con un salto, la tarjeta pudo quedar arriba sin haberse visto.
          card.style.setProperty('--desde', boundingClientRect.top < innerHeight / 2 ? '-2rem' : '2rem');
          card.style.setProperty('--espera', `${Math.min(arrived++, 4) * STEP}ms`);
          card.classList.replace('to-reveal', 'revealing');
        }
      }
    }, { rootMargin: COVERED });
    for (const card of cards) {
      card.addEventListener('animationend', settle);
      observer.observe(card);
    }
    return () => {
      observer.disconnect();
      for (const card of cards) {
        card.removeEventListener('animationend', settle);
        card.classList.remove('to-reveal', 'revealing');
      }
    };
  }, [list]);
}
