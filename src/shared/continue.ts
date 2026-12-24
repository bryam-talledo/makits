import type { Tool } from './tool';

const EVENT = 'makits-continue';

export interface Opened {
  files: File[];
  /** Sin herramienta todavía: falta elegir qué hacer con los archivos. */
  tool?: Tool;
}

/** Lo pedido antes de que alguien escuche, si la página aún está arrancando. */
let waiting: Opened | undefined;
let listening = 0;

/**
 * Pide abrir estos archivos en otra herramienta. Las herramientas no se conocen
 * entre sí: quien escucha y muestra las opciones es `catalog/ContinueWith.tsx`.
 */
export function continueWith(files: File[], tool?: Tool) {
  if (listening) dispatchEvent(new CustomEvent<Opened>(EVENT, { detail: { files, tool } }));
  else waiting = { files, tool };
}

export function onContinue(open: (opened: Opened) => void) {
  const listen = (event: Event) => open((event as CustomEvent<Opened>).detail);
  addEventListener(EVENT, listen);
  listening++;
  if (waiting) open(waiting);
  waiting = undefined;
  return () => {
    removeEventListener(EVENT, listen);
    listening--;
  };
}
