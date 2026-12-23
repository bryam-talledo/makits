import { shrink } from '../../shared/image/canvas';
import { boundsOf, inkBounds, keepInk, type Stroke } from './processor';

/** Una firma lista para usar: PNG transparente y sin márgenes. */
export interface Signature {
  url: string;
  bytes: Uint8Array<ArrayBuffer>;
  /** Alto entre ancho. */
  ratio: number;
}

/** Grosor del trazo, en partes del ancho del recuadro. */
const THICKNESS = 0.008;
/** Píxeles de una firma que ocupara todo el recuadro: sobra para imprimirla. */
const DETAIL = 1600;

/** Dibuja los trazos con curvas entre los puntos medios, para que no se noten las esquinas. */
export function drawStrokes(context: CanvasRenderingContext2D, strokes: Stroke[], width: number, color: string) {
  context.strokeStyle = context.fillStyle = color;
  context.lineWidth = THICKNESS * width;
  context.lineCap = context.lineJoin = 'round';
  for (const stroke of strokes) {
    const points = stroke.map(([x, y]) => [x * width, y * width] as const);
    const [first] = points;
    if (!first) continue;
    context.beginPath();
    context.moveTo(...first);
    for (let i = 1; i < points.length - 1; i++) {
      const [[x, y], [nextX, nextY]] = [points[i]!, points[i + 1]!];
      context.quadraticCurveTo(x, y, (x + nextX) / 2, (y + nextY) / 2);
    }
    context.lineTo(...points.at(-1)!);
    context.stroke();
  }
}

// Sin `toBlob`: con el equipo ocupado puede tardar segundos en empezar, y el botón parecería no responder.
function finish(canvas: HTMLCanvasElement): Signature {
  const url = canvas.toDataURL('image/png');
  const bytes = Uint8Array.from(atob(url.slice(url.indexOf(',') + 1)), (character) => character.charCodeAt(0));
  return { url, bytes, ratio: canvas.height / canvas.width };
}

export function signatureFromStrokes(strokes: Stroke[], color: string): Signature | null {
  const bounds = boundsOf(strokes.flat());
  if (!bounds) return null;
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil((bounds.width + THICKNESS * 2) * DETAIL);
  canvas.height = Math.ceil((bounds.height + THICKNESS * 2) * DETAIL);
  const context = canvas.getContext('2d')!;
  context.translate((THICKNESS - bounds.left) * DETAIL, (THICKNESS - bounds.top) * DETAIL);
  drawStrokes(context, strokes, DETAIL, color);
  return finish(canvas);
}

/** Null si en la foto no se distingue una firma. Falla si el navegador no puede abrirla. */
export async function signatureFromPhoto(file: File): Promise<Signature | null> {
  const bitmap = await createImageBitmap(file);
  const { canvas, context } = shrink(bitmap, DETAIL);
  bitmap.close();
  const image = context.getImageData(0, 0, canvas.width, canvas.height);
  keepInk(image.data);
  const bounds = inkBounds(image.data, canvas.width);
  if (!bounds) return null;
  canvas.width = bounds.width;
  canvas.height = bounds.height;
  context.putImageData(image, -bounds.left, -bounds.top);
  return finish(canvas);
}
