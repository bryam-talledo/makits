import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { onContinue } from '../shared/continue';
import type { Locale } from '../shared/i18n';
import OpenedFiles, { type Opened } from './OpenedFiles';

interface Step extends Opened {
  /** El `id` de la herramienta que creó los archivos. */
  from: string;
  /** Donde se dibuja. Solo el paso actual está en la página. */
  box: HTMLElement;
  /** Lo que se veía antes, para devolverlo al retroceder. */
  previous: { nodes: Node[]; scroll: number };
}

const depthOf = (state: unknown) => (state as { step?: number } | null)?.step ?? 0;

/**
 * Sigue con un resultado en otra herramienta, en la misma página, porque navegar
 * perdería los archivos. Lo anterior se saca de la página sin cerrarlo: al volver
 * sigue como estaba y, mientras tanto, sus `id` y opciones no chocan con los nuevos.
 */
export default function ContinueWith({ locale }: { locale: Locale }) {
  const [steps, setSteps] = useState<Step[]>([]);
  const latest = useRef(steps);
  const place = useRef<HTMLDivElement>(null);

  function show(next: Step[]) {
    latest.current = next;
    setSteps(next);
  }

  useEffect(() => {
    // Tras recargar no quedan archivos, pero el navegador recuerda en qué paso estaba.
    if (depthOf(history.state)) history.replaceState(null, '');

    const stop = onContinue((files) => {
      const main = place.current!.closest('main')!;
      const own = place.current!.closest('astro-island')!;
      const current = latest.current;
      const nodes = current.length ? [current.at(-1)!.box] : [...main.childNodes].filter((node) => node !== own);
      const from = main.querySelector<HTMLElement>('[data-tool]')!.dataset.tool!;
      show([...current, { files, from, box: document.createElement('div'), previous: { nodes, scroll: scrollY } }]);
      // Así también vuelve el gesto de retroceder del teléfono.
      history.pushState({ step: current.length + 1 }, '');
    });

    const back = (event: PopStateEvent) => {
      const current = latest.current;
      const depth = depthOf(event.state);
      if (depth >= current.length) return;
      const { nodes, scroll } = current[depth]!.previous;
      current.at(-1)!.box.remove();
      if (depth) place.current!.append(...nodes);
      else place.current!.closest('astro-island')!.before(...nodes);
      show(current.slice(0, depth));
      scrollTo({ top: scroll, behavior: 'instant' });
      document.querySelector<HTMLElement>('main [data-continue]')?.focus({ preventScroll: true });
    };
    addEventListener('popstate', back);
    return () => {
      stop();
      removeEventListener('popstate', back);
    };
  }, []);

  useLayoutEffect(() => {
    const step = steps.at(-1);
    if (!step || step.box.isConnected) return;
    for (const node of step.previous.nodes) (node as ChildNode).remove();
    place.current!.append(step.box);
    scrollTo({ top: 0, behavior: 'instant' });
  }, [steps]);

  return (
    <div ref={place}>
      {steps.map((step, index) =>
        createPortal(
          <OpenedFiles
            opened={step}
            from={step.from}
            locale={locale}
            onChoose={(tool) => show(latest.current.map((item) => (item.box === step.box ? { ...item, tool } : item)))}
            onBack={() => history.back()}
          />,
          step.box,
          String(index),
        ),
      )}
    </div>
  );
}
