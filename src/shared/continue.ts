const EVENT = 'makits-continue';

/**
 * Pide abrir estos archivos en otra herramienta. Las herramientas no se conocen
 * entre sí: quien escucha y muestra las opciones es `catalog/ContinueWith.tsx`.
 */
export const continueWith = (files: File[]) => dispatchEvent(new CustomEvent(EVENT, { detail: files }));

export function onContinue(open: (files: File[]) => void) {
  const listen = (event: Event) => open((event as CustomEvent<File[]>).detail);
  addEventListener(EVENT, listen);
  return () => removeEventListener(EVENT, listen);
}
