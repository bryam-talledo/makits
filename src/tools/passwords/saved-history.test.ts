import { expect, it } from 'vitest';
import { addToHistory, restoreHistory, type Entry } from './saved-history';

it('la más reciente va primero, sin repetir y con un tope de 20', () => {
  let items: Entry[] = [];
  for (let i = 0; i < 25; i++) items = addToHistory(items, `clave-${i}`, i);
  expect(items).toHaveLength(20);
  expect(items[0]!.password).toBe('clave-24');
  items = addToHistory(items, 'clave-10', 99);
  expect(items).toHaveLength(20);
  expect(items[0]).toEqual({ password: 'clave-10', time: 99 });
});

it('descarta lo guardado que no se entiende', () => {
  const saved = JSON.parse('{"enabled":true,"items":[null,{"password":1,"time":2},{"password":"a","time":3}]}');
  expect(restoreHistory(saved)).toEqual({ enabled: true, items: [{ password: 'a', time: 3 }] });
});

it('sin haberlo activado, el historial está apagado y vacío', () => {
  const items = [{ password: 'a', time: 3 }];
  for (const saved of [{}, { items }, { enabled: false, items }]) expect(restoreHistory(saved)).toEqual({ enabled: false, items: [] });
});
