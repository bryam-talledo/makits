import { lessMotion } from './motion';

/** Lo más que se mueve una pupila, en unidades del dibujo. */
const LOOK = 1.6;

/** Maki y los iconos con ojos miran hacia el cursor o hacia donde se toca. Sin eso, se quedan quietos. */
export function followWithEyes() {
  let x = 0;
  let y = 0;
  let frame = 0;
  const turn = () => {
    frame = 0;
    for (const icon of document.querySelectorAll<SVGElement>('.face-icon, .maki')) {
      const box = icon.getBoundingClientRect();
      const dx = x - box.x - box.width / 2;
      const dy = y - box.y - box.height / 2;
      const distance = Math.hypot(dx, dy) || 1;
      icon.style.setProperty('--mira-x', `${(dx / distance) * LOOK}px`);
      icon.style.setProperty('--mira-y', `${(dy / distance) * LOOK}px`);
    }
  };
  const look = (event: PointerEvent) => {
    if (lessMotion()) return;
    x = event.clientX;
    y = event.clientY;
    frame ||= requestAnimationFrame(turn);
  };
  addEventListener('pointermove', look, { passive: true });
  addEventListener('pointerdown', look, { passive: true });
}
