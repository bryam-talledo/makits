import type { ComponentProps } from 'preact/compat';
import { formatBytes } from '../../shared/format';
import type { Locale } from '../../shared/i18n';
import type { PdfInfo } from '../../shared/pdf/document';
import type { PdfProblem } from '../../shared/pdf/problem';
import { texts as pdfTexts } from '../../shared/pdf/texts';
import DragGrip from '../../shared/ui/DragGrip';
import RowButtons from '../../shared/ui/RowButtons';
import { texts } from './texts';

export interface Item {
  id: number;
  file: File;
  /** Color del relleno: acompaña al archivo aunque cambie de posición. */
  tone: number;
  info?: PdfInfo;
  problem?: PdfProblem;
}

type Step = -1 | 1;

/** Un archivo de la lista: qué se sabe de él y los botones para moverlo o quitarlo. */
export default function MergeRow({
  locale,
  item,
  busy,
  canMove,
  onMove,
  onRemove,
  rowProps,
}: {
  locale: Locale;
  item: Item;
  busy: boolean;
  canMove: (step: Step) => boolean;
  onMove: (step: Step) => void;
  onRemove: () => void;
  /** Lo que hace falta para arrastrarla. */
  rowProps: ComponentProps<'li'>;
}) {
  const t = { ...pdfTexts[locale], ...texts[locale] };
  const { info, problem, tone } = item;
  const { name, size } = item.file;

  return (
    <li {...rowProps}>
      <DragGrip />
      <span className={`merge-tone tone-${tone}`} aria-hidden="true" />
      <div className="merge-file">
        <strong>{name}</strong>
        {problem ? (
          <span className="merge-problem">{t[problem]}</span>
        ) : (
          <span>
            {info ? `${t.pages(info.pages)}, ` : ''}
            {formatBytes(locale, size)}
          </span>
        )}
        {info?.signed && <span>{t.signed}</span>}
        {info?.form && <span>{t.form}</span>}
      </div>
      <RowButtons
        id={item.id}
        labels={{ up: t.up(name), down: t.down(name), remove: t.remove(name) }}
        busy={busy}
        canMove={canMove}
        onMove={onMove}
        onRemove={onRemove}
      />
    </li>
  );
}
