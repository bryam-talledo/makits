import type { ReactNode } from 'preact/compat';
import type { Locale } from '../i18n';
import DropFace from './DropFace';
import PointerText from './PointerText';
import { texts } from '../texts';
import './drop.css';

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
      <DropFace />
      {/* Con algo encima, el CSS cambia la frase por la de data-release */}
      <p className="drop-zone-title" role={opening === undefined ? undefined : 'status'} data-release={texts[locale].release}>
        <span>{opening || <PointerText mouse={mouse} touch={touch} />}</span>
      </p>
      {children}
      <p>{texts[locale].privacy}</p>
    </div>
  );
}
