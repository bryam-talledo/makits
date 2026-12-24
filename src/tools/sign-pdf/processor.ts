/** Un punto de un trazo, en partes del recuadro donde se dibuja: de 0 a 1 de su ancho. */
export type Point = [x: number, y: number];
export type Stroke = Point[];

/** Dónde va la firma en una página: de 0 a 1, desde arriba a la izquierda. */
export interface Place {
  left: number;
  top: number;
  width: number;
}

/** Lo menos y lo más que puede medir una firma. */
export const WIDTHS = [0.08, 0.7] as const;
/** Alto de una línea de texto, en partes del ancho de la página. En una hoja A4, el normal equivale a unos 14 puntos. */
export const TEXT_SIZES = { min: 0.014, normal: 0.03, max: 0.1 };
/** Abajo a la derecha, como en casi todos los documentos. */
export const START: Place = { left: 0.6, top: 0.78, width: 0.28 };

/**
 * Deja la firma o el texto dentro de la página. `ratio` es su alto entre su
 * ancho, y `pageRatio`, lo mismo de la página.
 */
export function keepInside({ left, top, width }: Place, ratio: number, pageRatio: number, limits: readonly [number, number] = WIDTHS): Place {
  // Una firma muy alta en una página apaisada se saldría por abajo.
  const fits = Math.min(Math.max(width, limits[0]), limits[1], pageRatio / ratio);
  const height = (fits * ratio) / pageRatio;
  const clamp = (value: number, max: number) => Math.max(0, Math.min(value, max));
  return { left: clamp(left, 1 - fits), top: clamp(top, 1 - height), width: fits };
}

/** El ancho de un texto sale de su letra: al escribir más, crece hacia la derecha sin cambiar de tamaño. */
export const placeText = (at: { left: number; top: number }, size: number, ratio: number, pageRatio: number): Place =>
  keepInside({ left: at.left, top: at.top, width: size / ratio }, ratio, pageRatio, [0, 1]);

/** Cambia el tamaño sin mover el centro. */
export function resize(place: Place, width: number, ratio: number, pageRatio: number): Place {
  const change = place.width - width;
  return keepInside({ left: place.left + change / 2, top: place.top + (change * ratio) / pageRatio / 2, width }, ratio, pageRatio);
}

/** El rectángulo que ocupa lo dibujado. Null si no hay nada. */
export function boundsOf(points: Point[]) {
  if (!points.length) return null;
  const [xs, ys] = [points.map(([x]) => x), points.map(([, y]) => y)];
  const [left, top] = [Math.min(...xs), Math.min(...ys)];
  return { left, top, width: Math.max(...xs) - left, height: Math.max(...ys) - top };
}

/**
 * De la foto de una firma en papel deja solo la tinta: el papel se vuelve
 * transparente. Cambia `data`, que lleva rojo, verde, azul y opacidad. Si la
 * imagen ya era transparente, no la toca.
 */
export function keepInk(data: Uint8ClampedArray) {
  const lights: number[] = [];
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3]! < 250) return;
    lights.push(lightOf(data, i));
  }
  // El papel es casi toda la foto: su claridad es la de los puntos más claros, sin contar los brillos.
  const paper = [...lights].sort((a, b) => a - b)[Math.floor(lights.length * 0.8)] ?? 255;
  const [clear, solid] = [paper * 0.82, paper * 0.5];
  for (let i = 0; i < data.length; i += 4) {
    data[i + 3] = 255 * Math.max(0, Math.min(1, (clear - lights[i / 4]!) / (clear - solid || 1)));
  }
}

const lightOf = (data: Uint8ClampedArray, at: number) => 0.3 * data[at]! + 0.59 * data[at + 1]! + 0.11 * data[at + 2]!;

/** El rectángulo con tinta de una imagen, en píxeles. Null si está vacía. */
export function inkBounds(data: Uint8ClampedArray, width: number) {
  let [left, top, right, bottom] = [Infinity, Infinity, -1, -1];
  for (let i = 3; i < data.length; i += 4) {
    if (data[i]! < 40) continue;
    const at = (i - 3) / 4;
    const [x, y] = [at % width, Math.floor(at / width)];
    left = Math.min(left, x);
    right = Math.max(right, x);
    top = Math.min(top, y);
    bottom = y;
  }
  return right < 0 ? null : { left, top, width: right - left + 1, height: bottom - top + 1 };
}
