import { useEffect, useState } from 'preact/compat';
import { scheduleChime, unlockSound } from './chime';
import { advance, durationOf, elapsed, following, fresh, isFinished, pause, start, type Phase, type Settings } from './processor';

/** La sesión en marcha y lo que se puede hacer con ella. Une el reloj con lo de fuera: hora, sonido y pantalla. */
export function useSession(settings: Settings) {
  const [session, setSession] = useState(() => fresh());
  const [now, setNow] = useState(0);
  const running = session.since !== null;

  useEffect(() => {
    if (!running) return;
    const update = () => {
      const time = Date.now();
      setNow(time);
      setSession((current) => advance(current, settings, time));
    };
    const ticker = new Worker(new URL('./tick.worker.ts', import.meta.url), { type: 'module' });
    ticker.onmessage = update;
    document.addEventListener('visibilitychange', update);
    return () => {
      ticker.terminate();
      document.removeEventListener('visibilitychange', update);
    };
  }, [running, settings]);

  useEffect(() => {
    if (session.since === null || !settings.sound) return;
    return scheduleChime(durationOf(session.phase, settings) - elapsed(session, Date.now()));
  }, [session.since, session.phase, settings.sound, settings.work, settings.short, settings.long]);

  useKeepAwake(running && settings.awake);
  useLeaveWarning(running);

  const duration = durationOf(session.phase, settings);
  const spent = Math.min(duration, elapsed(session, Math.max(now, session.since ?? 0)));
  const finished = isFinished(session, settings);

  function play() {
    unlockSound();
    const time = Date.now();
    setNow(time);
    setSession((current) => start(isFinished(current, settings) ? following(current, true) : current, time));
  }

  return {
    session,
    duration,
    spent,
    running,
    finished,
    play,
    pause: () => setSession((current) => pause(current, Date.now())),
    /** Vuelve al principio de la fase; si ya estaba ahí, empieza la cuenta de bloques de nuevo. */
    reset: () => setSession((current) => (current.spent || current.since !== null ? fresh(current.phase, current.done) : fresh())),
    skip: () =>
      setSession((current) => {
        const next = following(current, isFinished(current, settings));
        return current.since === null ? next : start(next, Date.now());
      }),
    choose: (phase: Phase) => setSession((current) => fresh(phase, current.done)),
  };
}

function useKeepAwake(wanted: boolean) {
  useEffect(() => {
    if (!wanted || !('wakeLock' in navigator)) return;
    let lock: WakeLockSentinel | undefined;
    let cancelled = false;
    // El navegador lo suelta al ocultar la pestaña: se pide otra vez al volver.
    const request = () => {
      if (document.visibilityState !== 'visible') return;
      navigator.wakeLock.request('screen').then(
        (granted) => (cancelled ? void granted.release() : (lock = granted)),
        () => {},
      );
    };
    request();
    document.addEventListener('visibilitychange', request);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', request);
      void lock?.release();
    };
  }, [wanted]);
}

/** El tiempo no se guarda: antes de salir con él corriendo, el navegador pregunta. */
function useLeaveWarning(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    addEventListener('beforeunload', warn);
    return () => removeEventListener('beforeunload', warn);
  }, [active]);
}
