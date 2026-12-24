import type { Tool } from './tool';

const EVENT = 'makits-continue';

export interface Opened {
  files: File[];
  /** Sin herramienta todavía: falta elegir qué hacer con los archivos. */
  tool?: Tool;
}

/**
 * Pide abrir estos archivos en otra herramienta. Las herramientas no se conocen
 * entre sí: quien escucha y muestra las opciones es `catalog/ContinueWith.tsx`.
 */
export const continueWith = (files: File[], tool?: Tool) =>
  dispatchEvent(new CustomEvent<Opened>(EVENT, { detail: { files, tool } }));

export function onContinue(open: (opened: Opened) => void) {
  const listen = (event: Event) => open((event as CustomEvent<Opened>).detail);
  addEventListener(EVENT, listen);
  return () => removeEventListener(EVENT, listen);
}
