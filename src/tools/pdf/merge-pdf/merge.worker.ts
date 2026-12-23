import { inspectPdf, mergePdfs, PdfError, type PdfInfo, type PdfProblem } from './processor';

export type WorkerRequest = { type: 'inspect' | 'merge'; files: File[] };

export type WorkerResponse =
  | { type: 'inspected'; index: number; info: PdfInfo }
  | { type: 'rejected'; index: number; problem: PdfProblem }
  | { type: 'progress'; done: number }
  | { type: 'finished'; bytes?: Uint8Array<ArrayBuffer> }
  | { type: 'failed' };

const send = (message: WorkerResponse, transfer: Transferable[] = []) =>
  postMessage(message, { transfer });

const read = async (file: File) => new Uint8Array(await file.arrayBuffer());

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
  // Se transfiere el búfer en vez de copiarlo: evita duplicar el PDF en memoria.
  send({ type: 'finished', bytes: bytes as Uint8Array<ArrayBuffer> }, [bytes.buffer as ArrayBuffer]);
}

addEventListener('message', async ({ data }: MessageEvent<WorkerRequest>) => {
  try {
    await (data.type === 'inspect' ? inspect(data.files) : merge(data.files));
  } catch {
    send({ type: 'failed' });
  }
});
