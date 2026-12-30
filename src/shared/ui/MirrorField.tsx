import { useLayoutEffect, type ReactNode, type RefObject } from 'preact/compat';
import './mirror-field.css';

/**
 * Un campo de texto que se puede resaltar. Un <textarea> no admite colores, así que
 * detrás lleva un calco con el mismo texto, invisible, que pinta los fondos. El
 * calco da la altura y quien se desplaza es la caja: así nunca se separan.
 */
export default function MirrorField({
  id,
  className,
  text,
  placeholder,
  describedBy,
  box,
  field,
  onChange,
  onScroll,
  children,
}: {
  id: string;
  className: string;
  text: string;
  placeholder: string;
  describedBy?: string;
  box: RefObject<HTMLDivElement | null>;
  field: RefObject<HTMLTextAreaElement | null>;
  onChange: (text: string) => void;
  onScroll?: () => void;
  /** El calco: el mismo texto, acabado en un salto de línea para que la última también ocupe su sitio. */
  children: ReactNode;
}) {
  // Al escribir al final, el navegador puede desplazar el campo antes de que el calco crezca.
  useLayoutEffect(() => {
    const textarea = field.current!;
    if (!textarea.scrollTop) return;
    box.current!.scrollTop += textarea.scrollTop;
    textarea.scrollTop = 0;
  });

  // Con -1, Firefox no detiene el tabulador en la caja antes de llegar al campo.
  return (
    <div className={`mirror-box ${className}`} ref={box} tabIndex={-1} onScroll={onScroll}>
      <div className="mirror-sheet">
        <div className="mirror-text" aria-hidden="true">{children}</div>
        <textarea
          id={id}
          ref={field}
          value={text}
          placeholder={placeholder}
          aria-describedby={describedBy}
          spellcheck={false}
          autoComplete="off"
          onChange={(event) => onChange(event.currentTarget.value)}
        />
      </div>
    </div>
  );
}
