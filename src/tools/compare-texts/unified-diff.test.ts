import { applyPatch } from 'diff';
import { describe, expect, it } from 'vitest';
import { compareTexts } from './processor';
import { toUnifiedDiff } from './unified-diff';

const diff = (before: string, after: string, names = { before: 'nota.txt', after: 'nota.txt' }) =>
  toUnifiedDiff(compareTexts(before, after), names);
const numbers = (count: number) => Array.from({ length: count }, (_, index) => `${index + 1}`);

describe('toUnifiedDiff', () => {
  it('escribe lo mismo que Git', () => {
    expect(diff('uno\ndos\ntres\n', 'uno\nDOS\ntres\ncuatro\n')).toBe(
      '--- a/nota.txt\n+++ b/nota.txt\n@@ -1,3 +1,4 @@\n uno\n-dos\n+DOS\n tres\n+cuatro\n',
    );
  });

  it('avisa cuando falta el salto de línea del final', () => {
    expect(diff('a\n', 'a')).toContain('@@ -1 +1 @@\n-a\n+a\n\\ No newline at end of file\n');
  });

  it('separa en bloques los cambios lejanos y junta los cercanos', () => {
    const change = (...lines: number[]) => numbers(30).map((line) => (lines.includes(Number(line)) ? `${line}!` : line)).join('\n');
    const blocks = (after: string) => diff(change(), after).match(/^@@.*/gm);
    expect(blocks(change(5, 12))).toEqual(['@@ -2,14 +2,14 @@']);
    expect(blocks(change(5, 13))).toEqual(['@@ -2,7 +2,7 @@', '@@ -10,7 +10,7 @@']);
  });

  it('marca dónde acaba un nombre con espacios', () => {
    expect(diff('a', 'b', { before: 'mi nota.txt', after: 'b.txt' })).toMatch(/^--- a\/mi nota\.txt\t\n\+\+\+ b\/b\.txt\n/);
  });

  it('aplicado al original, da siempre el texto cambiado', () => {
    // Azar con semilla: si falla, falla siempre igual.
    let seed = 7;
    const random = (max: number) => (seed = (seed * 48271) % 2147483647) % max;
    const text = () => Array.from({ length: 1 + random(25) }, () => ['', 'a', 'b', 'c d', 'c e'][random(5)]).join('\n');
    for (let i = 0; i < 2000; i++) {
      const [before, after] = [text(), text()];
      if (before !== after) expect(applyPatch(before, diff(before, after)), JSON.stringify([before, after])).toBe(after);
    }
  });
});
