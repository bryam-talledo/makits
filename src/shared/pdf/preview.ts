import PdfWorker from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?worker';

/** Ancho de las miniaturas en píxeles reales: el doble del que se ve, para pantallas nítidas. */
const WIDTH = 320;

export interface Preview {
  /** Dibuja una página (desde 0) y devuelve la imagen. `size` es su lado mayor en píxeles. */
  draw(index: number, size?: number): Promise<string>;
  close(): void;
}

const library = () => import('pdfjs-dist/legacy/build/pdf.mjs');

/** Descarga el visor antes de necesitarlo, para que funcione aunque se corte la conexión. */
let port: Worker | null = null;
export function preparePreview() {
  port ??= new PdfWorker();
  void library().catch(() => {});
}

/** Las miniaturas son una ayuda: si una falla, la herramienta sigue con los números de página. */
export async function openPreview(file: File): Promise<Preview> {
  const { getDocument, PDFWorker } = await library();
  port ??= new PdfWorker();
  const worker = PDFWorker.create({ port });
  const task = getDocument({ data: new Uint8Array(await file.arrayBuffer()), worker, enableXfa: false });
  const document = await task.promise;
  const canvas = globalThis.document.createElement('canvas');
  // De una en una y en el mismo lienzo: cientos de lienzos agotarían la memoria de un teléfono.
  let queue: Promise<unknown> = Promise.resolve();

  async function render(index: number, size: number) {
    const page = await document.getPage(index + 1);
    const { width, height } = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({ scale: size / Math.max(width, height) });
    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);
    await page.render({ canvas, viewport, background: '#ffffff' }).promise;
    page.cleanup();
    return canvas.toDataURL('image/jpeg', 0.8);
  }

  return {
    draw(index, size = WIDTH) {
      const image = queue.then(() => render(index, size));
      queue = image.catch(() => {});
      return image;
    },
    close: () => void task.destroy(),
  };
}
