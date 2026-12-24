import { expect, it } from 'vitest';
import { relatedTo } from './related';
import { tools } from './tools';

it('cada herramienta lleva a otras tres que existen, y desde alguna se llega a ella', () => {
  const linked = new Set<string>();
  for (const tool of tools) {
    const others = relatedTo(tool);
    expect(others.every(Boolean), tool.id).toBe(true);
    expect(new Set(others).size, tool.id).toBe(3);
    expect(others, tool.id).not.toContain(tool);
    for (const { id } of others) linked.add(id);
  }
  expect(tools.map(({ id }) => id).filter((id) => !linked.has(id))).toEqual([]);
});
