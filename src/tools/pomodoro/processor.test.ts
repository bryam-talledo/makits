import { describe, expect, it } from 'vitest';
import { advance, clock, defaults, elapsed, following, fresh, inRound, isFinished, pause, restoreSettings, sceneFor, start } from './processor';

const MINUTE = 60_000;

describe('el reloj', () => {
  it('cuenta desde la hora en que empezó y guarda lo que lleva al pausar', () => {
    const paused = pause(start(fresh(), 1000), 1000 + 3 * MINUTE);
    expect(elapsed(paused, 9_999_999)).toBe(3 * MINUTE);
    expect(elapsed(start(paused, 0), 2 * MINUTE)).toBe(5 * MINUTE);
  });
  it('pulsar empezar dos veces no reinicia la cuenta', () => expect(start(start(fresh(), 10), 500).since).toBe(10));
  it('al cumplirse la fase se queda terminada', () => {
    const over = advance(start(fresh(), 0), defaults, 26 * MINUTE);
    expect(over).toMatchObject({ phase: 'work', spent: 25 * MINUTE, since: null });
    expect(isFinished(over, defaults)).toBe(true);
  });
  it('con inicio solo, sigue desde la hora en que acabó cada fase aunque nadie mire', () => {
    const now = advance(start(fresh(), 0), { ...defaults, auto: true }, 32 * MINUTE);
    expect(now).toMatchObject({ phase: 'work', done: 1 });
    expect(elapsed(now, 32 * MINUTE)).toBe(2 * MINUTE);
  });
  it('el cuarto bloque lleva al descanso largo y saltar no suma', () => {
    expect(following(fresh('work', 3), true)).toMatchObject({ phase: 'long', done: 4 });
    expect(following(fresh('work', 3), false)).toMatchObject({ phase: 'short', done: 3 });
    expect(following(fresh('short', 2), true)).toMatchObject({ phase: 'work', done: 2 });
  });
  it('los puntos se llenan hasta cuatro y vuelven a empezar', () => {
    expect(inRound(fresh('long', 4), defaults)).toBe(4);
    expect(inRound(fresh('work', 4), defaults)).toBe(0);
    expect(inRound(fresh('work', 5), defaults)).toBe(1);
    const ended = (done: number) => advance(start(fresh('work', done), 0), defaults, 25 * MINUTE);
    expect([inRound(ended(0), defaults), inRound(ended(3), defaults)]).toEqual([1, 4]);
  });
});

it('la escena depende de lo que dure', () => {
  expect([sceneFor('work', 1), sceneFor('work', 25), sceneFor('work', 26), sceneFor('work', 60), sceneFor('work', 61)]).toEqual(['cake', 'cake', 'road', 'road', 'flight']);
  expect([sceneFor('short', 5), sceneFor('long', 60)]).toEqual(['coffee', 'coffee']);
});

it('escribe el tiempo que falta redondeando hacia arriba', () => {
  expect([clock(0), clock(1), clock(65_000), clock(3_600_000 + 61_000)]).toEqual(['00:00', '00:01', '01:05', '1:01:01']);
});

it('ante algo guardado que no sirve, usa lo de siempre', () => {
  expect(restoreSettings({ work: 999, short: 2.5, long: 20, sound: 'no' as never, auto: true })).toEqual({ ...defaults, long: 20, auto: true });
});
