import { zipSync } from 'fflate';
import { compressPdf } from './compress';
import { recompress } from './recompress';
import type { Strength } from '../compression/levels';
import { protectPdf, rotatePages, stampPages, unlockPdf, writeNumbers, type PageNumbers, type StampedImage } from './edit';
import { createFromImages, extractPages, inspectPdf, mergePdfs, type PageOptions, type PdfImage, type PdfInfo } from './document';
import { PdfError, type PdfProblem } from './problem';

/** Un PDF nuevo con estas páginas (desde 0) del original. */
export interface Part {
  name: string;
  pages: number[];
}

export type WorkerRequest =
  | { type: 'inspect'; files: File[] }
  | { type: 'merge'; files: File[] }
  | { type: 'extract'; file: File; parts: Part[] }
  | { type: 'images'; images: PdfImage[]; options: PageOptions }
  | { type: 'rotate'; file: File; turns: number[] }
  | { type: 'protect'; file: File; password: string }
  | { type: 'unlock'; file: File; password: string }
  | { type: 'stamp'; file: File; images: StampedImage[] }
  | { type: 'number'; file: File; numbers: PageNumbers }
  | { type: 'compress'; file: File; strength: Strength };

export type WorkerResponse =
  | { type: 'inspected'; index: number; info: PdfInfo }
  | { type: 'rejected'; index: number; problem: PdfProblem }
  | { type: 'progress'; done: number }
  | { type: 'finished'; bytes?: Uint8Array<ArrayBuffer> }
  | { type: 'failed'; problem?: PdfProblem };

const send = (message: WorkerResponse, transfer: Transferable[] = []) =>
  postMessage(message, { transfer });

const read = async (file: File) => new Uint8Array(await file.arrayBuffer());

// Se transfiere el búfer en vez de copiarlo: evita duplicar el PDF en memoria.
const finish = (bytes: Uint8Array) =>
  send({ type: 'finished', bytes: bytes as Uint8Array<ArrayBuffer> }, [bytes.buffer as ArrayBuffer]);

async function inspect(files: File[]) {
  for (const [index, file] of files.entries()) {
    try {
      send({ type: 'inspected', index, info: await inspectPdf(await read(file)) });
    } catch (error) {
      send({ type: 'rejected', index, problem: error instanceof PdfError ? error.problem : 'damaged' });
    }
  }
  send({ type: 'finished' });
}

async function merge(files: File[]) {
  const bytes = await mergePdfs(
    files.map((file) => () => read(file)),
    (done) => send({ type: 'progress', done }),
  );
  finish(bytes);
}

/** Con una sola parte sale un PDF; con varias, un ZIP. */
async function extract(file: File, parts: Part[]) {
  const pdfs = await extractPages(
    await read(file),
    parts.map(({ pages }) => pages),
    (done) => send({ type: 'progress', done }),
  );
  // Sin comprimir: un PDF ya viene comprimido por dentro.
  finish(pdfs.length === 1 ? pdfs[0]! : zipSync(Object.fromEntries(parts.map(({ name }, i) => [name, pdfs[i]!])), { level: 0 }));
}

/** Lo que cambia un solo PDF y devuelve otro. */
async function edit(file: File, change: (bytes: Uint8Array<ArrayBuffer>) => Promise<Uint8Array>) {
  finish(await change(await read(file)));
}

type Job = WorkerRequest['type'];
type Request<Type extends Job> = Extract<WorkerRequest, { type: Type }>;

/** Qué hace cada pedido. Si se añade uno y falta aquí, no compila. */
const jobs: { [Type in Job]: (request: Request<Type>) => Promise<void> } = {
  inspect: ({ files }) => inspect(files),
  merge: ({ files }) => merge(files),
  extract: ({ file, parts }) => extract(file, parts),
  images: async ({ images, options }) => finish(await createFromImages(images, options)),
  rotate: ({ file, turns }) => edit(file, (bytes) => rotatePages(bytes, turns)),
  protect: ({ file, password }) => edit(file, (bytes) => protectPdf(bytes, password)),
  unlock: ({ file, password }) => edit(file, (bytes) => unlockPdf(bytes, password)),
  stamp: ({ file, images }) => edit(file, (bytes) => stampPages(bytes, images)),
  number: ({ file, numbers }) => edit(file, (bytes) => writeNumbers(bytes, numbers)),
  compress: ({ file, strength }) =>
    edit(file, (bytes) => compressPdf(bytes, strength, recompress, (done) => send({ type: 'progress', done }))),
};

addEventListener('message', async ({ data }: MessageEvent<WorkerRequest>) => {
  try {
    // TypeScript no relaciona el tipo del pedido con su entrada: la tabla ya lo garantiza.
    await (jobs[data.type] as (request: WorkerRequest) => Promise<void>)(data);
  } catch (error) {
    send({ type: 'failed', problem: error instanceof PdfError ? error.problem : undefined });
  }
});
