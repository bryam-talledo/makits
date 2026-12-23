import { zipSync } from 'fflate';
import { createFromImages, extractPages, inspectPdf, mergePdfs, PdfError, type PageOptions, type PdfImage, type PdfInfo, type PdfProblem } from './document';

/** Un PDF nuevo con estas páginas (desde 0) del original. */
export interface Part {
  name: string;
  pages: number[];
}

export type WorkerRequest =
  | { type: 'inspect'; files: File[] }
  | { type: 'merge'; files: File[] }
  | { type: 'extract'; file: File; parts: Part[] }
  | { type: 'images'; images: PdfImage[]; options: PageOptions };

export type WorkerResponse =
  | { type: 'inspected'; index: number; info: PdfInfo }
  | { type: 'rejected'; index: number; problem: PdfProblem }
  | { type: 'progress'; done: number }
  | { type: 'finished'; bytes?: Uint8Array<ArrayBuffer> }
  | { type: 'failed' };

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

addEventListener('message', async ({ data }: MessageEvent<WorkerRequest>) => {
  try {
    if (data.type === 'inspect') await inspect(data.files);
    else if (data.type === 'merge') await merge(data.files);
    else if (data.type === 'images') finish(await createFromImages(data.images, data.options));
    else await extract(data.file, data.parts);
  } catch {
    send({ type: 'failed' });
  }
});
