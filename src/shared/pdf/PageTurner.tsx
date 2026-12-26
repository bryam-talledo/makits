import type { ReactNode } from 'preact/compat';
import type { Locale } from '../i18n';
import IconButton from '../ui/IconButton';
import { Left, Right } from '../ui/icons';
import { texts } from './texts';

/** Pasa de una página a otra y dice cuál se ve. */
export default function PageTurner({ locale, page, pages, disabled, onChange, children }: {
  locale: Locale;
  /** Desde 0. */
  page: number;
  pages: number;
  disabled: boolean;
  onChange: (page: number) => void;
  /** Otros botones, al final de la fila. */
  children?: ReactNode;
}) {
  const t = texts[locale];
  return (
    <div className="pdf-turner">
      <div className="icon-buttons">
        {([-1, 1] as const).map((step) => (
          <IconButton
            key={step}
            icon={step < 0 ? Left : Right}
            label={step < 0 ? t.previous : t.next}
            disabled={disabled || page + step < 0 || page + step >= pages}
            onClick={() => onChange(page + step)}
          />
        ))}
      </div>
      <p role="status">{t.page(page + 1)} / {pages}</p>
      {children}
    </div>
  );
}
