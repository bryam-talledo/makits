import type { ReactNode } from 'preact/compat';

/** Un error que los lectores de pantalla leen en cuanto aparece. Sin texto no dibuja nada. */
export function ErrorNotice({ children }: { children: ReactNode }) {
  return children ? <p className="notice notice-error" role="alert">{children}</p> : null;
}

/** Lo que sigue a copiar: el botón ya confirma a la vista, y esto lo dice en voz alta o avisa si falló. */
export function CopyNotice({ done, error }: { done: string | false | null; error: string | false }) {
  return (
    <>
      <p className="visually-hidden" role="status">{done || ''}</p>
      <ErrorNotice>{error}</ErrorNotice>
    </>
  );
}
