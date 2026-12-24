export const strengths = ['light', 'medium', 'strong'] as const;
/** Cuánto comprimir: poco, medio o mucho. Cada herramienta decide qué hace con cada nivel. */
export type Strength = (typeof strengths)[number];
