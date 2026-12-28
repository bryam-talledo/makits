/** Un recuadro que tapa, en partes del ancho y del alto de la foto: así vale para cualquier tamaño. */
export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** Más pequeño que esto no tapa nada y no se podría agarrar. */
export const MIN = 0.02;

/** El que se pone sin arrastrar, para moverlo después. */
export const START: Box = { left: 0.3, top: 0.4, width: 0.4, height: 0.12 };

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** El recuadro entre dos puntos, se arrastre en la dirección que se arrastre. */
export function between(x1: number, y1: number, x2: number, y2: number): Box {
  const [left, right] = [clamp(Math.min(x1, x2), 0, 1), clamp(Math.max(x1, x2), 0, 1)];
  const [top, bottom] = [clamp(Math.min(y1, y2), 0, 1), clamp(Math.max(y1, y2), 0, 1)];
  return { left, top, width: right - left, height: bottom - top };
}

/** Lo mueve sin dejar que salga de la foto. */
export const moveTo = (box: Box, left: number, top: number): Box => ({
  ...box,
  left: clamp(left, 0, 1 - box.width),
  top: clamp(top, 0, 1 - box.height),
});

/** Cambia su tamaño desde la esquina de abajo a la derecha. */
export const resizeTo = (box: Box, width: number, height: number): Box => ({
  ...box,
  width: clamp(width, MIN, Math.max(MIN, 1 - box.left)),
  height: clamp(height, MIN, Math.max(MIN, 1 - box.top)),
});

/**
 * En píxeles, redondeando hacia fuera: un borde a medias dejaría asomar una
 * franja de lo que se quería tapar. El margen evita que 0.3 × 100 cuente como 31.
 */
export function toPixels({ left, top, width, height }: Box, imageWidth: number, imageHeight: number) {
  const SLACK = 1e-6;
  const x = Math.floor(left * imageWidth + SLACK);
  const y = Math.floor(top * imageHeight + SLACK);
  return {
    x,
    y,
    width: Math.ceil((left + width) * imageWidth - SLACK) - x,
    height: Math.ceil((top + height) * imageHeight - SLACK) - y,
  };
}

/** El iPhone no dibuja lienzos de más de unos 16 millones de píxeles. */
const MAX_PIXELS = 16_000_000;

/** El lado mayor con el que se puede guardar la foto. Si ya cabe, el suyo. */
export function longestSide(width: number, height: number): number {
  const scale = Math.min(1, Math.sqrt(MAX_PIXELS / (width * height)));
  return Math.floor(Math.max(width, height) * scale);
}

/** Una foto sigue en JPG. Lo demás sale en PNG, que no pierde calidad en las capturas y conserva lo transparente. */
export const outputOf = (type: string) =>
  /^image\/(jpeg|heic|heif)$/.test(type)
    ? { type: 'image/jpeg', extension: 'jpg' }
    : { type: 'image/png', extension: 'png' };
