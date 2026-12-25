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
async function edit(data: Extract<WorkerRequest, { file: File }>): Promise<Uint8Array> {
  const bytes = await read(data.file);
  switch (data.type) {
    case 'rotate': return rotatePages(bytes, data.turns);
    case 'protect': return protectPdf(bytes, data.password);
    case 'unlock': return unlockPdf(bytes, data.password);
    case 'stamp': return stampPages(bytes, data.images);
    case 'number': return writeNumbers(bytes, data.numbers);
    case 'compress': return compressPdf(bytes, data.strength, recompress, (done) => send({ type: 'progress', done }));
    default: throw new Error('unknown');
  }
}

addEventListener('message', async ({ data }: MessageEvent<WorkerRequest>) => {
  try {
    if (data.type === 'inspect') await inspect(data.files);
    else if (data.type === 'merge') await merge(data.files);
    else if (data.type === 'images') finish(await createFromImages(data.images, data.options));
    else if (data.type === 'extract') await extract(data.file, data.parts);
    else finish(await edit(data));
  } catch (error) {
    send({ type: 'failed', problem: error instanceof PdfError ? error.problem : undefined });
  }
});
