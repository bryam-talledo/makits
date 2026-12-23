import type { Part, WorkerRequest, WorkerResponse } from './pdf.worker';

const createWorker = () =>
  new Worker(new URL('./pdf.worker.ts', import.meta.url), { type: 'module' });

let spare: Worker | null = null;

/**
 * Deja un worker cargado antes de necesitarlo. Así la herramienta sigue
 * funcionando si la conexión se corta después de abrir la página.
 */
export function prepareWorker() {
  spare ??= createWorker();
}

export function discardWorker() {
  spare?.terminate();
  spare = null;
}

/**
 * Usa un worker por operación y lo cierra al acabar. Cerrarlo libera de golpe
 * la memoria que usó y, además, es la forma de cancelar.
 */
function run(
  request: WorkerRequest,
  signal: AbortSignal,
  onMessage: (message: WorkerResponse) => void,
): Promise<Uint8Array<ArrayBuffer> | undefined> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) return reject(signal.reason);
    const worker = spare ?? createWorker();
    spare = null;
    prepareWorker();
    const abort = () => {
      worker.terminate();
      reject(signal.reason);
    };
    const close = () => {
      worker.terminate();
      signal.removeEventListener('abort', abort);
    };
    signal.addEventListener('abort', abort, { once: true });
    worker.onerror = () => {
      close();
      reject(new Error('worker-error'));
    };
    worker.onmessage = ({ data }: MessageEvent<WorkerResponse>) => {
      if (data.type === 'finished') {
        close();
        resolve(data.bytes);
      } else if (data.type === 'failed') {
        close();
        reject(new Error('worker-failed'));
      } else {
        onMessage(data);
      }
    };
    worker.postMessage(request);
  });
}

export const inspectFiles = (
  files: File[],
  signal: AbortSignal,
  onMessage: (message: WorkerResponse) => void,
) => run({ type: 'inspect', files }, signal, onMessage);

export async function extractParts(
  file: File,
  parts: Part[],
  signal: AbortSignal,
  onProgress: (done: number) => void,
): Promise<Blob> {
  const bytes = await run({ type: 'extract', file, parts }, signal, (message) => {
    if (message.type === 'progress') onProgress(message.done);
  });
  return new Blob([bytes!], { type: parts.length === 1 ? 'application/pdf' : 'application/zip' });
}

export async function mergeFiles(
  files: File[],
  signal: AbortSignal,
  onProgress: (done: number) => void,
): Promise<Blob> {
  const bytes = await run({ type: 'merge', files }, signal, (message) => {
    if (message.type === 'progress') onProgress(message.done);
  });
  return new Blob([bytes!], { type: 'application/pdf' });
}
