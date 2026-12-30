/*
 * El reloj del Pomodoro. Todo son funciones sin estado propio: reciben la sesión
 * y la hora, y devuelven otra. El tiempo sale de la hora en que empezó, no de ir
 * restando segundos: una pestaña en segundo plano se frena y se atrasaría.
 */
export const phases = ['work', 'short', 'long'] as const;
export type Phase = (typeof phases)[number];

/** Los minutos que admite cada fase. */
export const limits = { work: [1, 180], short: [1, 30], long: [1, 60] } as const satisfies Record<Phase, readonly [number, number]>;
/** Cada cuántos bloques de trabajo toca el descanso largo. */
export const ROUND = 4;

export type Settings = Record<Phase, number> & {
  sound: boolean;
  /** La fase siguiente empieza sola. */
  auto: boolean;
  /** La pantalla no se apaga mientras corre el tiempo. */
  awake: boolean;
};

export const defaults: Settings = { work: 25, short: 5, long: 15, sound: true, auto: false, awake: true };

export function restoreSettings(saved: Partial<Settings>): Settings {
  const minutes = (phase: Phase) => {
    const value = saved[phase];
    const [min, max] = limits[phase];
    return Number.isInteger(value) && value! >= min && value! <= max ? value! : defaults[phase];
  };
  const flag = (key: 'sound' | 'auto' | 'awake') => (typeof saved[key] === 'boolean' ? saved[key] : defaults[key]);
  return { work: minutes('work'), short: minutes('short'), long: minutes('long'), sound: flag('sound'), auto: flag('auto'), awake: flag('awake') };
}

export const durationOf = (phase: Phase, settings: Settings) => settings[phase] * 60_000;

export type Session = {
  phase: Phase;
  /** Bloques de trabajo terminados. */
  done: number;
  /** Lo que ya pasó antes de la última pausa. */
  spent: number;
  /** La hora en que se reanudó, o null si está parado. */
  since: number | null;
};

export const fresh = (phase: Phase = 'work', done = 0): Session => ({ phase, done, spent: 0, since: null });

export const elapsed = (session: Session, now: number) => session.spent + (session.since === null ? 0 : Math.max(0, now - session.since));

export const start = (session: Session, now: number): Session => (session.since === null ? { ...session, since: now } : session);

export const pause = (session: Session, now: number): Session => ({ ...session, spent: elapsed(session, now), since: null });

/** La fase que sigue y cuántos bloques quedan hechos al pasar a ella. Saltar un bloque no lo cuenta. */
export function following({ phase, done }: Session, completed: boolean): Session {
  if (phase !== 'work') return fresh('work', done);
  const next = done + (completed ? 1 : 0);
  return fresh(completed && next % ROUND === 0 ? 'long' : 'short', next);
}

/**
 * Pone la sesión al día. Una fase cumplida queda parada al final, para que se vea
 * terminada, o, con `auto`, pasa a la siguiente contando desde la hora exacta en
 * que acabó, aunque nadie estuviera mirando.
 */
export function advance(session: Session, settings: Settings, now: number): Session {
  let current = session;
  while (current.since !== null) {
    const duration = durationOf(current.phase, settings);
    if (elapsed(current, now) < duration) break;
    if (!settings.auto) return { ...current, spent: duration, since: null };
    const endedAt = current.since + duration - current.spent;
    current = start(following(current, true), endedAt);
  }
  return current;
}

export const isFinished = (session: Session, settings: Settings) => session.since === null && session.spent >= durationOf(session.phase, settings);

/** Bloques hechos en la vuelta actual, de 0 a 4. El que acaba de terminar ya cuenta, aunque siga en pantalla. */
export function inRound(session: Session, settings: Settings) {
  const justEnded = session.phase === 'work' && isFinished(session, settings);
  const done = session.done + (justEnded ? 1 : 0);
  // Con los cuatro hechos se ven llenos hasta que empieza la vuelta siguiente.
  return done % ROUND === 0 && done > 0 && (justEnded || session.phase === 'long') ? ROUND : done % ROUND;
}

export type SceneId = 'coffee' | 'cake' | 'road' | 'flight';

/** Qué se ve según lo que dure: los descansos son un café; el trabajo, según el largo. */
export const sceneFor = (phase: Phase, minutes: number): SceneId =>
  phase !== 'work' ? 'coffee' : minutes <= 25 ? 'cake' : minutes <= 60 ? 'road' : 'flight';

/** «04:05», o «1:04:05» a partir de una hora. */
export function clock(milliseconds: number) {
  const total = Math.ceil(milliseconds / 1000);
  const two = (value: number) => String(value).padStart(2, '0');
  const hours = Math.floor(total / 3600);
  return `${hours ? `${hours}:` : ''}${two(Math.floor(total / 60) % 60)}:${two(total % 60)}`;
}
