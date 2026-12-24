/**
 * Para que el traductor del navegador no toque una contraseña o una palabra contada: `<p {...noTranslate}>`.
 * Escribir `translate="no"` no sirve: Preact lo guarda en `element.translate`, que es sí o no, y cualquier
 * texto cuenta como sí.
 */
export const noTranslate = { ref: (element: HTMLElement | null) => element?.setAttribute('translate', 'no') };
