import type { ReactNode } from 'preact/compat';
import type { Locale } from '../i18n';
import PointerText from './PointerText';
import { texts } from '../texts';

/** El recuadro para elegir o soltar archivos cuando todavía no hay ninguno. Dentro va su botón. */
export default function DropZone({
  locale,
  mouse,
  touch,
  opening,
  children,
}: {
  locale: Locale;
  mouse: string;
  touch: string;
  /** Lo que se dice mientras se abre el archivo. Sin él, el título no cambia nunca. */
  opening?: string | false;
  children: ReactNode;
}) {
  return (
    <div className="drop-zone">
      <p className="drop-zone-title" role={opening === undefined ? undefined : 'status'}>
        {opening || <PointerText mouse={mouse} touch={touch} />}
      </p>
      {children}
      <p>{texts[locale].privacy}</p>
    </div>
  );
}
