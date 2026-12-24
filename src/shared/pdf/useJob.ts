import { useEffect, useRef, useState } from 'preact/compat';
import { downloadBlob } from '../files';

export type Work = (signal: AbortSignal, onProgress: (done: number) => void) => Promise<Blob>;

/** Crear un archivo que puede tardar: cuenta el avance, deja cancelar y recuerda lo creado. */
export function useJob() {
  /** Null si no hay nada en marcha. */
  const [progress, setProgress] = useState<number | null>(null);
  const [result, setResult] = useState<Blob | null>(null);
  const [downloaded, setDownloaded] = useState(false);
  const running = useRef<AbortController | null>(null);

  useEffect(() => () => running.current?.abort(), []);

  /** Lo ya creado, o uno nuevo. Null si se canceló; si falla, lanza el error. */
  async function make(work: Work): Promise<Blob | null> {
    if (result) return result;
    const controller = new AbortController();
    running.current = controller;
    setProgress(0);
    try {
      const blob = await work(controller.signal, setProgress);
      setResult(blob);
      return blob;
    } catch (error) {
      if (controller.signal.aborted) return null;
      throw error;
    } finally {
      running.current = null;
      setProgress(null);
    }
  }

  return {
    progress,
    result,
    /** Ya se descargó: se ofrece hacerlo otra vez. */
    downloaded,
    make,
    download(blob: Blob, fileName: string) {
      downloadBlob(blob, fileName);
      setDownloaded(true);
    },
    cancel: () => running.current?.abort(),
    /** Olvida lo creado: ya no corresponde a lo que se ve. */
    discard() {
      setResult(null);
      setDownloaded(false);
    },
  };
}
