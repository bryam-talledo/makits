import { useEffect, useRef, useState } from 'react';
import { downloadBlob } from '../files';

export type Work = (signal: AbortSignal, onProgress: (done: number) => void) => Promise<Blob>;

/** Crear un archivo que puede tardar: cuenta el avance, deja cancelar y lo descarga al terminar. */
export function useJob() {
  /** Null si no hay nada en marcha. */
  const [progress, setProgress] = useState<number | null>(null);
  const [result, setResult] = useState<Blob | null>(null);
  const running = useRef<AbortController | null>(null);

  useEffect(() => () => running.current?.abort(), []);

  /** Devuelve false si falló. Cancelar no cuenta como fallo: lo pidió la persona. */
  async function start(fileName: string, work: Work): Promise<boolean> {
    const controller = new AbortController();
    running.current = controller;
    setResult(null);
    setProgress(0);
    try {
      const blob = await work(controller.signal, setProgress);
      setResult(blob);
      downloadBlob(blob, fileName);
      return true;
    } catch {
      return controller.signal.aborted;
    } finally {
      running.current = null;
      setProgress(null);
    }
  }

  return {
    progress,
    result,
    start,
    cancel: () => running.current?.abort(),
    /** Olvida lo creado: ya no corresponde a lo que se ve. */
    discard: () => setResult(null),
  };
}
