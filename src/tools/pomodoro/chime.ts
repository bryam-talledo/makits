/*
 * El aviso sonoro, hecho por el navegador: no hay archivo que descargar. Se deja
 * programado al empezar, en el reloj del audio, así suena a su hora aunque la
 * pestaña esté en segundo plano y sus temporizadores se frenen.
 */
let context: AudioContext | undefined;

/** Los navegadores solo dejan sonar tras un gesto: se llama al pulsar. */
export function unlockSound() {
  try {
    context ??= new AudioContext();
    void context.resume();
  } catch {}
}

/** Programa tres notas para dentro de `delay` milisegundos. Devuelve cómo anularlas si aún no suenan. */
export function scheduleChime(delay: number) {
  if (!context) return () => {};
  const audio = context;
  // La pantalla puede tardar en programarlo, con el bloque ya cumplido: un momento pasado es un error.
  const at = audio.currentTime + Math.max(0, delay) / 1000;
  const notes = [659.25, 783.99, 1046.5].map((frequency, index) => {
    const from = at + index * 0.18;
    const oscillator = audio.createOscillator();
    const volume = audio.createGain();
    oscillator.type = 'triangle';
    oscillator.frequency.value = frequency;
    volume.gain.setValueAtTime(0, from);
    volume.gain.linearRampToValueAtTime(0.25, from + 0.02);
    volume.gain.exponentialRampToValueAtTime(0.001, from + 0.6);
    oscillator.connect(volume).connect(audio.destination);
    oscillator.start(from);
    oscillator.stop(from + 0.65);
    return oscillator;
  });
  return () => {
    if (audio.currentTime < at - 0.5) for (const note of notes) note.disconnect();
  };
}
