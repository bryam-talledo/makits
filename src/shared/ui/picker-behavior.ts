/**
 * Hace que una lista de Picker.tsx se maneje como un select: flechas para
 * moverse, Escape para salir, y se cierra al tocar fuera. Va aparte porque el
 * selector de idioma es HTML sin Preact, que funciona hasta sin JavaScript.
 */
export function setUpPicker(picker: HTMLDetailsElement, signal?: AbortSignal) {
  const summary = picker.querySelector('summary')!;
  const list = picker.querySelector('ul')!;
  const options = () => [...list.querySelectorAll<HTMLElement>('a, button')];
  const current = () => options().findIndex((option) => option.ariaCurrent);

  picker.addEventListener('toggle', () => {
    if (!picker.open) return;
    // La lista puede ser larga: se abre con lo elegido a la vista.
    const chosen = options()[current()];
    if (chosen) list.scrollTop = chosen.offsetTop - (list.clientHeight - chosen.offsetHeight) / 2;
    list.scrollIntoView({ block: 'nearest' });
  }, { signal });

  picker.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && picker.open) {
      event.preventDefault(); // si está en el menú lateral, que no se cierre también
      picker.open = false;
      summary.focus({ preventScroll: true });
      return;
    }
    const items = options();
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    const edge = { Home: 0, End: items.length - 1 }[event.key];
    if (step === undefined && (edge === undefined || !picker.open)) return;
    event.preventDefault();
    const from = items.indexOf(document.activeElement as HTMLElement);
    const next = edge ?? (from < 0 ? Math.max(0, current()) : (from + step! + items.length) % items.length);
    picker.open = true;
    items[next]!.focus();
  }, { signal });

  const closeOutside = (event: Event) => {
    if (!picker.contains(event.target as Node)) picker.open = false;
  };
  document.addEventListener('pointerdown', closeOutside, { signal });
  document.addEventListener('focusin', (event) => {
    // En iPhone, tocar una opción no la enfoca a ella, sino a lo que contiene la lista, como el menú
    // lateral. Si se cerrara ahí, el toque se perdería y no se elegiría nada.
    if (!(event.target as Node).contains(picker)) closeOutside(event);
  }, { signal });
  // Al volver atrás, la página no debe aparecer con la lista abierta.
  window.addEventListener('pagehide', () => (picker.open = false), { signal });
}
