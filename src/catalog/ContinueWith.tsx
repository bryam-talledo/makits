import { createPortal, Fragment, useEffect, useLayoutEffect, useRef, useState } from 'preact/compat';
import { onContinue, type Opened } from '../shared/continue';
import { localize, type Locale } from '../shared/i18n';
import { readPage, showPage, stepOf, stepState, type PageInfo } from '../shared/page';
import { titleOf, type Tool } from '../shared/tool';
import OpenedFiles from './OpenedFiles';

interface Step extends Opened {
  /** El `id` de la herramienta que creó los archivos. En la portada no hay. */
  from?: string;
  /** Donde se dibuja. Solo el paso actual está en la página. */
  box: HTMLElement;
  /** Lo que se veía antes, para devolverlo al retroceder. */
  previous: { nodes: Node[]; scroll: number; page: PageInfo };
}

/**
 * Abre archivos en otra herramienta, en la misma página, porque navegar los
 * perdería. La dirección sí cambia: al recargar, se queda en la que se estaba viendo. Lo anterior se saca de la página sin cerrarlo: al volver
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

  /** La herramienta que se ve pasa a ser la de la dirección, el título y el selector de idioma. */
  function present(tool: Tool) {
    history.replaceState(history.state, '', tool[locale].path);
    showPage({ title: titleOf(tool, locale), paths: localize((item) => tool[item].path) });
  }

  useEffect(() => {
    const stop = onContinue(({ files, tool }) => {
      const main = place.current!.closest('main')!;
      const own = place.current!.closest('astro-island')!;
      const current = latest.current;
      const nodes = current.length ? [current.at(-1)!.box] : [...main.childNodes].filter((node) => node !== own);
      const from = main.querySelector<HTMLElement>('[data-tool]')?.dataset.tool;
      show([...current, { files, tool, from, box: document.createElement('div'), previous: { nodes, scroll: scrollY, page: readPage() } }]);
      // Así también vuelve el gesto de retroceder del teléfono.
      history.pushState(stepState(current.length + 1), '');
      if (tool) present(tool);
    });

    const back = (event: PopStateEvent) => {
      const current = latest.current;
      const depth = stepOf(event.state);
      // Hacia delante no queda nada: ese paso se cerró al volver.
      if (depth > current.length) return history.go(current.length - depth);
      if (depth === current.length) return;
      const { nodes, scroll, page } = current[depth]!.previous;
      showPage(page);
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
      {steps.map((step, index) => (
        <Fragment key={index}>
          {createPortal(
            <OpenedFiles
              opened={step}
              from={step.from}
              locale={locale}
              onChoose={(tool) => {
                show(latest.current.map((item) => (item.box === step.box ? { ...item, tool } : item)));
                present(tool);
              }}
              onBack={() => history.back()}
            />,
            step.box,
          )}
        </Fragment>
      ))}
    </div>
  );
}
