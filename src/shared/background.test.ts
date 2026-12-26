import { describe, expect, it, vi } from 'vitest';
import { workerTask } from './background';

/** Un worker de mentira: `reply` decide qué contesta. */
function fake(reply: (worker: Worker, input: number) => void) {
  const worker = { terminate: vi.fn(), postMessage: (input: number) => setTimeout(() => reply(worker, input)) } as unknown as Worker;
  return worker;
}
const say = (worker: Worker, data: unknown) => worker.onmessage!({ data } as MessageEvent);

const here = vi.fn((input: number) => input * 2);

describe('workerTask', () => {
  it('lo hace el worker, siempre el mismo y de uno en uno', async () => {
    here.mockClear();
    const asked: number[] = [];
    const create = vi.fn(() => fake((worker, input) => (asked.push(input), say(worker, { value: input * 2 }))));
    const task = workerTask(create, here);
    expect(await Promise.all([task.run(1), task.run(2), task.run(3)])).toEqual([2, 4, 6]);
    expect(asked).toEqual([1, 2, 3]);
    expect(create).toHaveBeenCalledTimes(1);
    expect(here).not.toHaveBeenCalled();
  });

  it('si el worker no carga, lo hace la página y no se vuelve a intentar', async () => {
    const create = vi.fn(() => fake((worker) => worker.onerror!({} as ErrorEvent)));
    const task = workerTask(create, here);
    expect(await task.run(1)).toBe(2);
    expect(await task.run(2)).toBe(4);
    expect(create).toHaveBeenCalledTimes(1);
  });

  it('también si no cargó antes de pedirle nada', async () => {
    const worker = fake(() => {});
    const task = workerTask(() => worker, here);
    task.prepare();
    worker.onerror!({} as ErrorEvent);
    expect(await task.run(3)).toBe(6);
  });

  it('si el worker falla, lo intenta la página; si también falla, se sabe y lo siguiente sigue', async () => {
    const task = workerTask(() => fake((worker) => say(worker, { failed: true })), (input: number) => {
      if (input < 0) throw new Error('no se puede');
      return input;
    });
    const bad = task.run(-1);
    const good = task.run(5);
    await expect(bad).rejects.toThrow('no se puede');
    expect(await good).toBe(5);
  });

  it('lo cancelado antes de su turno no se hace', async () => {
    const asked: number[] = [];
    const task = workerTask(() => fake((worker, input) => (asked.push(input), say(worker, { value: input }))), here);
    const stop = new AbortController();
    const first = task.run(1);
    const second = task.run(2, stop.signal);
    stop.abort();
    await expect(second).rejects.toThrow();
    expect([await first, await task.run(3)]).toEqual([1, 3]);
    expect(asked).toEqual([1, 3]);
  });

  it('sin lo que hace falta en un worker, no lo crea', async () => {
    const create = vi.fn(() => fake(() => {}));
    expect(await workerTask(create, here, () => false).run(4)).toBe(8);
    expect(create).not.toHaveBeenCalled();
  });
});
