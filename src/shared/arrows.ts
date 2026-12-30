/** Cuánto mueve una flecha del teclado, como parte del ancho y del alto de la hoja o la foto. */
const STEP = 0.01;
const ARROWS: Record<string, [number, number]> = { ArrowLeft: [-STEP, 0], ArrowRight: [STEP, 0], ArrowUp: [0, -STEP], ArrowDown: [0, STEP] };

/** Lo que avanza en x e y la tecla pulsada, si es una flecha. */
export const arrowStep = (key: string): [number, number] | undefined => ARROWS[key];
