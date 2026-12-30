import type { ComponentProps, ReactNode } from 'preact/compat';
import './split-box.css';

/** Un solo cuadro partido en dos textos: lado a lado si hay ancho, uno sobre otro en el celular. Dentro van dos `SplitSide`. */
export default function SplitBox({ middle, children }: {
  /** Un botón sobre la línea que los separa, fuera del recorte del cuadro. */
  middle?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="split">
      <div className="split-box">{children}</div>
      {middle}
    </div>
  );
}

/** Una mitad del cuadro: su nombre y sus iconos en una franja, y debajo el texto. */
export function SplitSide({
  label,
  note,
  badge,
  tools,
  toolsLast = false,
  isResult = false,
  className = '',
  children,
  ...props
}: Omit<ComponentProps<'div'>, 'label' | 'className'> & {
  className?: string;
  label: ReactNode;
  /** Un dato bajo el nombre, como el del archivo abierto. Se corta si no cabe. */
  note?: string;
  badge?: ReactNode;
  tools?: ReactNode;
  /** Los iconos se ven arriba, pero Tab llega a ellos después del texto. */
  toolsLast?: boolean;
  /** No se escribe en él: el fondo lo distingue. */
  isResult?: boolean;
}) {
  const buttons = tools && <div className="split-tools">{tools}</div>;
  return (
    <div className={`split-side ${isResult ? 'is-result' : ''} ${className}`.trim()} {...props}>
      <div className="split-head">
        <div className="split-name">
          {label}
          {note && <span title={note}>{note}</span>}
        </div>
        {badge}
      </div>
      {!toolsLast && buttons}
      <div className="split-body">{children}</div>
      {toolsLast && buttons}
    </div>
  );
}
