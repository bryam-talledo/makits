import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { continueWith, onContinue } from './continue';

// Estas pruebas corren sin navegador: basta con algo que reparta eventos.
beforeEach(() => {
  const target = new EventTarget();
  for (const name of ['addEventListener', 'removeEventListener', 'dispatchEvent'] as const) vi.stubGlobal(name, target[name].bind(target));
});
afterEach(() => vi.unstubAllGlobals());

it('lo pedido antes de que alguien escuche no se pierde, y llega una sola vez', () => {
  const file = new File(['a'], 'a.pdf');
  continueWith([file]);
  const first = vi.fn();
  const stop = onContinue(first);
  expect(first).toHaveBeenCalledExactlyOnceWith({ files: [file], tool: undefined });
  continueWith([]);
  expect(first).toHaveBeenCalledTimes(2);
  stop();

  const second = vi.fn();
  onContinue(second)();
  expect(second).not.toHaveBeenCalled();
});
