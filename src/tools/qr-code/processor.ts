import type { Matrix } from './encoder';

export const contents = ['text', 'wifi'] as const;
export type Content = (typeof contents)[number];

/** Lo que lleva el código de ejemplo. Si Makits cambia de dirección, hay que cambiarla aquí. */
export const SAMPLE = 'https://makits.bryam-talledo-github.workers.dev';

export interface Wifi {
  name: string;
  password: string;
}

/** El formato que entienden las cámaras de iPhone y Android para conectarse a una red. */
export function wifiText({ name, password }: Wifi): string {
  if (!name) return '';
  const safe = (text: string) => text.replace(/[\\;,:"]/g, '\\$&');
  return password ? `WIFI:T:WPA;S:${safe(name)};P:${safe(password)};;` : `WIFI:T:nopass;S:${safe(name)};;`;
}

/** Con más cuadritos por lado que estos, a una cámara le cuesta leerlo en pantalla. */
const COMFORTABLE = 73;
export const isDense = (matrix: Matrix) => matrix.length > COMFORTABLE;

/** Margen blanco, en cuadritos. Los lectores lo necesitan para encontrar el código. */
export const MARGIN = 4;

/** Los cuadritos oscuros, como trazado de un SVG. */
export const pathOf = (matrix: Matrix) =>
  matrix.flatMap((row, y) => row.flatMap((dark, x) => (dark ? [`M${x} ${y}h1v1h-1z`] : []))).join('');

/** Un SVG suelto, con su margen. */
export function toSvg(matrix: Matrix): string {
  const size = matrix.length + MARGIN * 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-MARGIN} ${-MARGIN} ${size} ${size}" shape-rendering="crispEdges"><path fill="#fff" d="M${-MARGIN} ${-MARGIN}h${size}v${size}H0z"/><path d="${pathOf(matrix)}"/></svg>`;
}
