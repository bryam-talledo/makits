/* Los sonidos, hechos por el navegador: no hay archivos que descargar. */
let context: AudioContext | undefined;

/** Los navegadores solo dejan sonar tras un gesto: se llama al tocar. */
export function unlockSound() {
  try {
    // Sin esto, el iPhone calla los sonidos de una web si tiene puesto el modo silencio. Quien marca
    // «Con sonido» quiere oírlos. Solo existe en Safari 16.4 o posterior.
    const { audioSession } = navigator as Navigator & { audioSession?: { type: string } };
    if (audioSession) audioSession.type = 'playback';
    context ??= new AudioContext();
    void context.resume();
  } catch {}
}

/** Programa una nota para dentro de `delay` segundos. Devuelve cómo anularla. */
function note(frequency: number, delay = 0, time = 0.12) {
  if (!context) return () => {};
  const from = context.currentTime + delay;
  const oscillator = context.createOscillator();
  const volume = context.createGain();
  oscillator.type = 'triangle';
  oscillator.frequency.value = frequency;
  volume.gain.setValueAtTime(0, from);
  volume.gain.linearRampToValueAtTime(0.25, from + 0.01);
  volume.gain.exponentialRampToValueAtTime(0.001, from + time);
  oscillator.connect(volume).connect(context.destination);
  oscillator.start(from);
  oscillator.stop(from + time + 0.05);
  return () => oscillator.disconnect();
}

/** Entra un dedo. */
export const playTouch = () => void note(520);

/** Un tic por segundo, cada vez más agudo. Devuelve cómo anular los que faltan. */
export function playCountdown(seconds: number) {
  const ticks = Array.from({ length: seconds }, (_, second) => note(660 + second * 110, second));
  return () => ticks.forEach((stop) => stop());
}

/** Ya se eligió. */
export const playResult = () => [659.25, 783.99, 1046.5].forEach((frequency, index) => note(frequency, index * 0.12, 0.5));
