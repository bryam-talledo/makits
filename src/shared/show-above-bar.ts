/**
 * En un celular bajo, lo que acaba de cambiar puede quedar arriba, fuera de la
 * vista, o detrás de la barra de abajo: entonces se desplaza hasta `container`.
 */
export function showAboveBar(container: HTMLElement, top: string, bottom: string, behavior: ScrollBehavior) {
  const edge = (selector: string) => container.querySelector(selector)!.getBoundingClientRect();
  if (edge(top).top < 0 || edge(bottom).bottom > edge('.action-bar').top) container.scrollIntoView({ block: 'start', behavior });
}
