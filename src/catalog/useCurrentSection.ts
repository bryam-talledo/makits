import { useEffect, useState } from 'preact/compat';

/** Una sección cuenta como la que se está viendo cuando su título pasa de esta altura de la pantalla. */
const LINE = 0.4;

/**
 * Cuál de las secciones se está viendo: el `data-group` de la última cuyo título ya pasó la línea,
 * o `null` si aún no llegó ninguna. `list` cambia cuando cambian las secciones.
 */
export function useCurrentSection(selector: string, list: string) {
  const [current, setCurrent] = useState<string | null>(null);
  useEffect(() => {
    let frame = 0;
    function look() {
      frame = 0;
      const passed = [...document.querySelectorAll<HTMLElement>(selector)].filter((section) => section.getBoundingClientRect().top < innerHeight * LINE);
      setCurrent(passed.at(-1)?.dataset.group ?? null);
    }
    // Como mucho una vez por cuadro, por muchos avisos que lleguen.
    const schedule = () => {
      frame ||= requestAnimationFrame(look);
    };
    look();
    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('scroll', schedule);
      removeEventListener('resize', schedule);
    };
  }, [selector, list]);
  return current;
}
