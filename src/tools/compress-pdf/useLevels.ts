import { useEffect, useState } from 'preact/compat';
import { strengths, type Strength } from '../../shared/compression/levels';
import { compressFile } from '../../shared/pdf/client';
import { isWorthIt } from './processor';

/** El PDF ya comprimido, o por qué no lo hay: no bajaría de peso, o falló. */
export type Level = Blob | 'tight' | 'failed';

/**
 * Comprime de verdad con cada nivel, de uno en uno, para decir su peso exacto antes de descargar.
 * Empieza por el elegido. Si uno falla, no sigue solo con los demás: quizá al equipo le falta memoria.
 */
export function useLevels(file: File, chosen: Strength) {
  const [levels, setLevels] = useState<Partial<Record<Strength, Level>>>({});
  /** De 0 a 1, del nivel que se está calculando. */
  const [progress, setProgress] = useState(0);

  const others = Object.values(levels).includes('failed') ? undefined : strengths.find((item) => !levels[item]);
  const current = levels[chosen] ? others : chosen;

  useEffect(() => {
    if (!current) return;
    const controller = new AbortController();
    const finish = (level: Level) => {
      if (!controller.signal.aborted) setLevels((before) => ({ ...before, [current]: level }));
    };
    setProgress(0);
    compressFile(file, current, controller.signal, setProgress).then(
      (blob) => finish(isWorthIt(file.size, blob.size) ? blob : 'tight'),
      () => finish('failed'),
    );
    return () => controller.abort();
  }, [file, current]);

  return {
    levels,
    current,
    progress,
    retry: () => setLevels((before) => ({ ...before, [chosen]: undefined })),
  };
}
