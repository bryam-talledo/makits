import { expect, it } from 'vitest';
import type { Guides } from './guide';

const files = import.meta.glob<{ guides: Guides }>('../tools/*/guide.ts', { eager: true });

it('cada guía dice lo mismo en los idiomas que tiene, y su texto no se repite en otra', () => {
  const seen = new Map<string, string>();
  expect(Object.keys(files).length).toBeGreaterThan(0);
  for (const [file, { guides }] of Object.entries(files)) {
    const shape = ({ steps, sections, questions }: NonNullable<Guides['es']>) => [steps.length, sections.map(({ text }) => text.length), questions.length];
    for (const guide of Object.values(guides)) {
      expect(shape(guide), file).toEqual(shape(guides.es!));
      for (const text of [...guide.steps, ...guide.sections.flatMap((section) => section.text), ...guide.questions.map((item) => item.answer)]) {
        expect(seen.get(text), text).toBeUndefined();
        seen.set(text, file);
      }
    }
  }
});
