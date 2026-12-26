import { encode, type AnyCanvas } from '../../shared/image/canvas';

/*
 * WebKit, el motor de Safari y de los navegadores de iPhone, también Chrome, abre WebP pero no sabe
 * crearlo desde un canvas. Lo que sí tiene es un codificador de vídeo VP8, y un WebP con pérdida es
 * justo eso: un fotograma VP8 dentro de un contenedor RIFF (RFC 9649). Así no hace falta una librería
 * ni permitir WebAssembly en la CSP. Se mira lo que el navegador sabe hacer, nunca cuál es.
 */

/** VP8 trabaja con bloques de 16 × 16 píxeles. */
const BLOCK = 16;
/** Frente a un JPG de la misma calidad. Con este peso se ve igual o mejor: se midió con fotos. */
const BUDGET = 0.75;

const smallCanvas = (): AnyCanvas =>
  typeof document === 'undefined' ? new OffscreenCanvas(BLOCK, BLOCK) : Object.assign(document.createElement('canvas'), { width: BLOCK, height: BLOCK });

let native: Promise<boolean> | undefined;
/** Se pregunta una sola vez: el canvas no avisa, sino que hace un PNG entero para nada. */
const isNative = () => (native ??= (async () => {
  const canvas = smallCanvas();
  canvas.getContext('2d');
  return encode(canvas, 'image/webp').then(() => true, () => false);
})());

/** Si este navegador puede crear WebP, por su cuenta o con el codificador de vídeo. */
export async function canWriteWebp() {
  if (await isNative()) return true;
  return writeWithVideo(smallCanvas(), 0.8).then(() => true, () => false);
}

export const encodeWebp = async (canvas: AnyCanvas, quality: number) =>
  (await isNative()) ? encode(canvas, 'image/webp', quality) : writeWithVideo(canvas, quality);

async function writeWithVideo(canvas: AnyCanvas, quality: number) {
  const { width, height } = canvas;
  const context = canvas.getContext('2d') as CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
  const pixels = context.getImageData(0, 0, width, height).data;
  // Al codificador de vídeo se le pide un peso, no una calidad. El de un JPG dice cuánto detalle tiene la imagen.
  const { size } = await encode(canvas, 'image/jpeg', quality);
  const yuv = toYuv(pixels, width, height);
  const wanted = size * BUDGET;
  let frame = await encodeFrame(yuv, width, height, wanted * 8);
  // Con mucho detalle se pasa de lo pedido, y un WebP más pesado que el JPG no serviría. En un dibujo se queda corto y se nota.
  for (let ask = wanted, turn = 0; turn < 3 && (frame.length > size || frame.length < wanted * 0.85); turn++) {
    ask *= wanted / frame.length;
    frame = await encodeFrame(yuv, width, height, ask * 8);
  }
  return new Blob([wrap(frame, width, height, alphaOf(pixels))], { type: 'image/webp' });
}

const inBlocks = (length: number) => Math.ceil(length / BLOCK) * BLOCK;

async function encodeFrame(yuv: Uint8Array<ArrayBuffer>, width: number, height: number, bitrate: number) {
  const [codedWidth, codedHeight] = [inBlocks(width), inBlocks(height)];
  let frame: Uint8Array<ArrayBuffer> | undefined;
  let problem: DOMException | undefined;
  const encoder = new VideoEncoder({
    output: (chunk) => chunk.copyTo((frame = new Uint8Array(chunk.byteLength))),
    error: (error) => (problem = error),
  });
  try {
    // Un fotograma por segundo: lo que se pide por segundo es lo que pesa la imagen.
    encoder.configure({ codec: 'vp8', width: codedWidth, height: codedHeight, bitrate: Math.max(1000, Math.round(bitrate)), framerate: 1 });
    const image = new VideoFrame(yuv, { format: 'I420', codedWidth, codedHeight, timestamp: 0 });
    encoder.encode(image, { keyFrame: true });
    image.close();
    await encoder.flush();
  } finally {
    if (encoder.state !== 'closed') encoder.close();
  }
  if (problem || !frame) throw problem ?? new Error('encode');
  // Se codificaron bloques enteros. La medida de verdad se escribe en la cabecera: lo que sobra no se ve.
  const header = new DataView(frame.buffer);
  header.setUint16(6, width, true);
  header.setUint16(8, height, true);
  return frame;
}

/**
 * De RGBA a I420: el brillo de cada píxel y el color de cada cuatro. Se hace aquí porque WebP usa
 * los colores BT.601 y el navegador elegiría BT.709, que los cambia un poco.
 */
export function toYuv(pixels: Uint8ClampedArray, width: number, height: number) {
  const [fullWidth, fullHeight] = [inBlocks(width), inBlocks(height)];
  const luma = fullWidth * fullHeight;
  const yuv = new Uint8Array(luma * 1.5);
  // Lo que falta para completar un bloque repite el borde.
  const at = (x: number, y: number) => (Math.min(y, height - 1) * width + Math.min(x, width - 1)) * 4;
  for (let y = 0, to = 0; y < fullHeight; y++) {
    for (let x = 0; x < fullWidth; x++, to++) {
      const from = at(x, y);
      yuv[to] = 16.5 + 0.257 * pixels[from]! + 0.504 * pixels[from + 1]! + 0.098 * pixels[from + 2]!;
    }
  }
  for (let y = 0, to = luma; y < fullHeight; y += 2) {
    for (let x = 0; x < fullWidth; x += 2, to++) {
      let [red, green, blue, weight] = [0, 0, 0, 0];
      for (let corner = 0; corner < 4; corner++) {
        const from = at(x + (corner & 1), y + (corner >> 1));
        // Lo transparente es negro por debajo: sin contar cuánto se ve, oscurecería los bordes.
        const seen = pixels[from + 3]!;
        red += pixels[from]! * seen;
        green += pixels[from + 1]! * seen;
        blue += pixels[from + 2]! * seen;
        weight += seen;
      }
      weight ||= 1;
      yuv[to] = 128.5 + (-0.148 * red - 0.291 * green + 0.439 * blue) / weight;
      yuv[to + luma / 4] = 128.5 + (0.439 * red - 0.368 * green - 0.071 * blue) / weight;
    }
  }
  return yuv;
}

/** Cuánto se ve cada píxel. Null si se ven todos por completo. */
export function alphaOf(pixels: Uint8ClampedArray) {
  const alpha = new Uint8Array(pixels.length / 4);
  let clear = false;
  for (let i = 0; i < alpha.length; i++) {
    alpha[i] = pixels[i * 4 + 3]!;
    clear ||= alpha[i] !== 255;
  }
  return clear ? alpha : null;
}

/** El contenedor RIFF. La transparencia va aparte, porque VP8 no la tiene. */
function wrap(frame: Uint8Array, width: number, height: number, alpha: Uint8Array | null) {
  const parts: [name: string, data: Uint8Array][] = [['VP8 ', frame]];
  if (alpha) {
    const extended = new Uint8Array(10);
    const view = new DataView(extended.buffer);
    view.setUint8(0, 0x10); // lleva transparencia
    // Las medidas van en tres bytes; el cuarto lo pisa la siguiente o ya es cero.
    view.setUint32(4, width - 1, true);
    view.setUint16(7, height - 1, true);
    parts.unshift(['VP8X', extended], ['ALPH', packAlpha(alpha)]);
  }
  const size = parts.reduce((total, [, data]) => total + 8 + data.length + (data.length % 2), 4);
  const file = new Uint8Array(8 + size);
  const view = new DataView(file.buffer);
  const write = (text: string, position: number) => file.set(new TextEncoder().encode(text), position);
  write('RIFF', 0);
  view.setUint32(4, size, true);
  write('WEBP', 8);
  let position = 12;
  for (const [name, data] of parts) {
    write(name, position);
    view.setUint32(position + 4, data.length, true);
    file.set(data, position + 8);
    position += 8 + data.length + (data.length % 2);
  }
  return file;
}

/*
 * La transparencia se guarda sin pérdida (VP8L), con lo mínimo del formato: cada valor o «repite el
 * anterior tantas veces». Los códigos son fijos: cortos para lo que más sale en un recorte, que es
 * transparente del todo, opaco del todo y las repeticiones.
 */
const REPEATS = 256;
const SYMBOLS = REPEATS + 24;
const LONGEST_RUN = 4096;
/** Cuántos bits usa cada símbolo. Entre todos llenan el código justo, como pide el formato. */
const lengths = Array.from({ length: SYMBOLS }, (_, symbol) => (symbol === 0 || symbol === 255 ? 2 : symbol >= REPEATS ? 7 : symbol <= 66 ? 9 : 10));

/** Los bits de un código van del más alto al más bajo; los de un número, al revés. */
const reversed = (value: number, count: number) => {
  let result = 0;
  for (let i = 0; i < count; i++) result |= ((value >> i) & 1) << (count - 1 - i);
  return result;
};

/** Código canónico: por orden de longitud y, dentro de ella, de símbolo. */
const codes = (() => {
  const result: number[] = [];
  let code = 0;
  for (let length = 1; length <= 10; length++) {
    code <<= 1;
    lengths.forEach((own, symbol) => own === length && (result[symbol] = reversed(code++, length)));
  }
  return result;
})();

export function packAlpha(alpha: Uint8Array) {
  const bytes = [1]; // comprimida y sin filtros
  let pending = 0;
  let count = 0;
  const write = (value: number, bits: number) => {
    pending |= value << count;
    for (count += bits; count >= 8; count -= 8) {
      bytes.push(pending & 255);
      pending >>>= 8;
    }
  };
  const symbol = (which: number) => write(codes[which]!, lengths[which]!);

  write(0, 3); // sin transformar, sin caché de colores y con un solo grupo de códigos
  // Las longitudes usadas son 2, 7, 9 y 10. Cada una se escribe con dos bits, en el orden del formato.
  write(0, 1);
  write(14 - 4, 4);
  for (const length of [17, 18, 0, 1, 2, 3, 4, 5, 16, 6, 7, 8, 9, 10]) write([2, 7, 9, 10].includes(length) ? 2 : 0, 3);
  write(0, 1);
  for (const length of lengths) write(reversed([2, 7, 9, 10].indexOf(length), 2), 2);
  // Rojo, azul y opacidad no se usan: un único símbolo, el 0. En las distancias, el 1: el píxel de la izquierda.
  for (const only of [0, 0, 0, 1]) write(1 | (only << 3), 4);

  for (let i = 0; i < alpha.length; ) {
    let run = 0;
    while (i > 0 && run < LONGEST_RUN && i + run < alpha.length && alpha[i + run] === alpha[i - 1]) run++;
    if (run < 3) {
      symbol(alpha[i++]!);
      continue;
    }
    const rest = run - 1;
    if (rest < 4) symbol(REPEATS + rest);
    else {
      const extra = 30 - Math.clz32(rest);
      symbol(REPEATS + 2 * (extra + 1) + ((rest >> extra) & 1));
      write(rest & ((1 << extra) - 1), extra);
    }
    i += run;
  }
  if (count) bytes.push(pending & 255);
  return Uint8Array.from(bytes);
}
