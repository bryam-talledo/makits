/** Quien pide menos movimiento en su equipo no ve efectos. */
export const lessMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
