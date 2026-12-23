import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { recordVisit } from './recents';
import { forgetAll, load, save, usage } from './storage';

/** Un localStorage de mentira: lo guardado son sus propias claves, como en el navegador. */
const methods = {
  getItem(this: Record<string, string>, key: string) { return this[key] ?? null; },
  setItem(this: Record<string, string>, key: string, value: string) { this[key] = value; },
  removeItem(this: Record<string, string>, key: string) { delete this[key]; },
};

beforeEach(() => vi.stubGlobal('localStorage', Object.create(methods)));
afterEach(() => vi.unstubAllGlobals());

it('guarda y vuelve a leer, y un dato roto cuenta como vacío', () => {
  save('color', '#ff0000');
  expect(load('color')).toBe('#ff0000');
  localStorage.setItem('makits-color', '{roto');
  expect(load('color')).toBeNull();
  expect(load('nunca-guardado')).toBeNull();
});

it('borrar todo no toca lo que no es de Makits', () => {
  save('color', '#ff0000');
  localStorage.setItem('ajeno', 'x');
  forgetAll();
  expect({ ...localStorage }).toEqual({ ajeno: 'x' });
});

it('cuenta los bytes de cada cosa con su nombre, y una tilde ocupa dos', () => {
  localStorage.setItem('makits-a', 'é');
  localStorage.setItem('ajeno', 'xxxxx');
  expect(usage()).toEqual({ a: 'makits-a'.length + 2 });
});

it('las recientes van de la última a la primera, sin repetir y con un tope de 12', () => {
  for (let i = 1; i <= 14; i++) recordVisit(`herramienta-${i}`);
  recordVisit('herramienta-10');
  const saved = load('recents') as string[];
  expect(saved).toHaveLength(12);
  expect(saved.slice(0, 3)).toEqual(['herramienta-10', 'herramienta-14', 'herramienta-13']);
  expect(saved.filter((id) => id === 'herramienta-10')).toHaveLength(1);
});
