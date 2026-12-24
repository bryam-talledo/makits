import { PdfError } from './problem';
import type { PageOptions, PdfImage } from './document';
import type { Strength } from '../compression/levels';
import type { PageNumbers, StampedImage } from './edit';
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
        reject(data.problem ? new PdfError(data.problem) : new Error('worker-failed'));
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

type OnProgress = (done: number) => void;

async function create(request: WorkerRequest, type: string, signal: AbortSignal, onProgress: OnProgress): Promise<Blob> {
  const bytes = await run(request, signal, (message) => {
    if (message.type === 'progress') onProgress(message.done);
  });
  return new Blob([bytes!], { type });
}

export const extractParts = (file: File, parts: Part[], signal: AbortSignal, onProgress: OnProgress) =>
  create({ type: 'extract', file, parts }, parts.length === 1 ? 'application/pdf' : 'application/zip', signal, onProgress);

export const mergeFiles = (files: File[], signal: AbortSignal, onProgress: OnProgress) =>
  create({ type: 'merge', files }, 'application/pdf', signal, onProgress);

export const imagesToPdf = (images: PdfImage[], options: PageOptions, signal: AbortSignal) =>
  create({ type: 'images', images, options }, 'application/pdf', signal, () => {});

/** Lo que hacen las herramientas que cambian un solo PDF. */
const edit = (request: WorkerRequest, signal: AbortSignal, onProgress: OnProgress = () => {}) =>
  create(request, 'application/pdf', signal, onProgress);

export const rotateFile = (file: File, turns: number[], signal: AbortSignal) => edit({ type: 'rotate', file, turns }, signal);
export const protectFile = (file: File, password: string, signal: AbortSignal) => edit({ type: 'protect', file, password }, signal);
/** Falla con PdfError «password» si no es la contraseña. */
export const unlockFile = (file: File, password: string, signal: AbortSignal) => edit({ type: 'unlock', file, password }, signal);
export const stampFile = (file: File, images: StampedImage[], signal: AbortSignal) =>
  edit({ type: 'stamp', file, images }, signal);
export const numberFile = (file: File, numbers: PageNumbers, signal: AbortSignal) => edit({ type: 'number', file, numbers }, signal);
/** El avance va de 0 a 1. */
export const compressFile = (file: File, strength: Strength, signal: AbortSignal, onProgress: OnProgress) =>
  edit({ type: 'compress', file, strength }, signal, onProgress);
