import type { ComponentType } from 'preact/compat';
import type { Texts } from '../texts';
import type { Animate } from './motion';

export type ArtProps = { t: Texts; from: string; to: string };

/**
 * Una escena: el dibujo, cómo se mueve a lo largo de la fase y qué dice debajo.
 * El reloj no sabe cuál está puesta: para sumar una, basta con otra de estas.
 */
export type Scene = {
  Art: ComponentType<ArtProps>;
  animate: Animate;
  caption: (t: Texts, progress: number, minutes: number) => string;
};
