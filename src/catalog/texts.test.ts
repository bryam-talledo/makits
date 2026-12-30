import { expect, it } from 'vitest';
import { texts } from './texts';

it('en cada idioma, la parte en color es el final del título', () => {
  for (const { heading, accent } of Object.values(texts)) {
    expect(heading.endsWith(accent)).toBe(true);
    expect(heading.length).toBeGreaterThan(accent.length);
  }
});
