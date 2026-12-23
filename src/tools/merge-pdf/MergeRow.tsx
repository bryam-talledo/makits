import type { ComponentProps } from 'react';
import { formatBytes } from '../../shared/format';
import type { Locale } from '../../shared/i18n';
import type { PdfInfo, PdfProblem } from '../../shared/pdf/document';
import { texts as pdfTexts } from '../../shared/pdf/texts';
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
      <div className="icon-buttons">
        {([-1, 1] as const).map((step) => (
          <button
            key={step}
            type="button"
            data-move={`${item.id}:${step}`}
            aria-label={step < 0 ? t.up(name) : t.down(name)}
            aria-disabled={busy || !canMove(step)}
            onClick={() => onMove(step)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={step < 0 ? 'M5 15l7-7 7 7' : 'M5 9l7 7 7-7'} />
            </svg>
          </button>
        ))}
        <button type="button" aria-label={t.remove(name)} disabled={busy} onClick={onRemove}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      </div>
    </li>
  );
}
