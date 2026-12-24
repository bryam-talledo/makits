/** Los trazos propios de Makits: flechas y aspa de las filas. Los demás iconos salen de Lucide. */
const icon = (path: string) =>
  function Icon() {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d={path} /></svg>;
  };

export const Up = icon('M5 15l7-7 7 7');
export const Down = icon('M5 9l7 7 7-7');
export const Left = icon('M15 5l-7 7 7 7');
export const Right = icon('M9 5l7 7-7 7');
export const Cross = icon('M6 6l12 12M18 6L6 18');
