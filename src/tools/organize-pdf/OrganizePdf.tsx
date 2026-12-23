import { useEffect, useRef, useState } from 'react';
import type { Locale } from '../../shared/i18n';
import ExtractBar from '../../shared/pdf/ExtractBar';
import OnePdf, { type OpenedPdf } from '../../shared/pdf/OnePdf';
import PageThumb from '../../shared/pdf/PageThumb';
import { texts as pdfTexts } from '../../shared/pdf/texts';
import { move, parsePosition } from './processor';
import { texts } from './texts';
import './organize-pdf.css';

export default function OrganizePdf({ locale, initialFile }: { locale: Locale; initialFile?: File }) {
  return (
    <OnePdf locale={locale} initialFile={initialFile}>
      {(pdf) => <Organize pdf={pdf} locale={locale} />}
    </OnePdf>
  );
}

const originalOrder = (pages: number) => Array.from({ length: pages }, (_, index) => index);

function Organize({ pdf, locale }: { pdf: OpenedPdf; locale: Locale }) {
  const t = texts[locale];
  const { page: pageLabel } = pdfTexts[locale];
  /** Páginas del original (desde 0), en el orden en que saldrán. */
  const [order, setOrder] = useState(() => originalOrder(pdf.pages));
  const [busy, setBusy] = useState(false);
  const [dragged, setDragged] = useState<number | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const list = useRef<HTMLOListElement>(null);
  const changed = order.length !== pdf.pages || order.some((page, index) => page !== index);

  function place(from: number, to: number) {
    if (busy || from === to || to < 0 || to >= order.length) return;
    setOrder(move(order, from, to));
    setAnnouncement(t.moved(order[from]! + 1, to + 1, order.length));
  }

  /** Reordenar puede quitar el foco o sacar la página de la pantalla: se devuelve al mismo control. */
  function placeAndFocus(from: number, to: number, control: string) {
    place(from, to);
    const page = order[from];
    requestAnimationFrame(() => list.current?.querySelector<HTMLElement>(`[data-control="${page}:${control}"]`)?.focus());
  }

  return (
    <div>
      <p className="organize-help">
        <span className="only-mouse">{t.helpMouse}</span>
        <span className="only-touch">{t.helpTouch}</span>
      </p>
      <p className="visually-hidden" role="status">{announcement}</p>

      <ol className="pdf-pages organize-pages" ref={list}>
        {order.map((page, index) => {
          const number = page + 1;
          return (
            <li
              key={page}
              className={dragged === index ? 'is-moving' : undefined}
              draggable={!busy}
              onDragStart={(event) => {
                event.dataTransfer.effectAllowed = 'move';
                event.dataTransfer.setData('text/plain', '');
                setDragged(index);
              }}
              onDragEnter={() => {
                if (dragged === null || dragged === index) return;
                place(dragged, index);
                setDragged(index);
              }}
              onDragOver={(event) => dragged !== null && event.preventDefault()}
              onDrop={(event) => dragged !== null && event.preventDefault()}
              onDragEnd={() => setDragged(null)}
            >
              <PageThumb preview={pdf.preview} index={page} />
              <div className="organize-row">
                <Position
                  position={index + 1}
                  total={order.length}
                  label={t.position(number)}
                  control={`${page}:position`}
                  disabled={busy}
                  onChange={(position) => placeAndFocus(index, position - 1, 'position')}
                />
                <span>{pageLabel(number)}</span>
              </div>
              <div className="icon-buttons">
                {([-1, 1] as const).map((step) => (
                  <button
                    key={step}
                    type="button"
                    data-control={`${page}:${step}`}
                    aria-label={step < 0 ? t.back(number) : t.forward(number)}
                    aria-disabled={busy || order[index + step] === undefined}
                    onClick={() => placeAndFocus(index, index + step, String(step))}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d={step < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} />
                    </svg>
                  </button>
                ))}
                <button
                  type="button"
                  data-control={`${page}:remove`}
                  aria-label={t.remove(number)}
                  disabled={busy}
                  onClick={() => {
                    const next = order[index + 1] ?? order[index - 1];
                    setOrder(order.filter((item) => item !== page));
                    setAnnouncement(t.removed(number));
                    requestAnimationFrame(() =>
                      list.current?.querySelector<HTMLElement>(`[data-control="${next}:remove"]`)?.focus(),
                    );
                  }}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
                </button>
              </div>
            </li>
          );
        })}
      </ol>
      {!order.length && <p className="notice">{t.empty}</p>}

      <ExtractBar
        locale={locale}
        file={pdf.file}
        parts={[{ name: '', pages: order }]}
        fileName={`${pdf.name}-${t.suffix}.pdf`}
        label={t.save}
        done={t.done}
        disabled={!order.length || !changed}
        onBusy={setBusy}
      >
        <button type="button" className="button" disabled={busy || !changed} onClick={() => setOrder(originalOrder(pdf.pages))}>
          {t.reset}
        </button>
      </ExtractBar>
      {!changed && <p className="help">{t.unchanged}</p>}
    </div>
  );
}

/** En un PDF largo, escribir la posición ahorra tocar la flecha decenas de veces. */
function Position({
  position,
  total,
  label,
  control,
  disabled,
  onChange,
}: {
  position: number;
  total: number;
  label: string;
  control: string;
  disabled: boolean;
  onChange: (position: number) => void;
}) {
  const [text, setText] = useState(String(position));
  const skipBlur = useRef(false);
  useEffect(() => setText(String(position)), [position]);

  // Se mueve al terminar de escribir: al teclear «12», no debe saltar primero a la 1.
  function finish() {
    const next = parsePosition(text, total);
    setText(String(position));
    if (next !== null && next !== position) onChange(next);
  }

  return (
    <input
      type="text"
      inputMode="numeric"
      autoComplete="off"
      aria-label={label}
      data-control={control}
      disabled={disabled}
      value={text}
      onChange={(event) => setText(event.target.value)}
      onFocus={(event) => event.target.select()}
      onKeyDown={(event) => {
        if (event.key !== 'Enter') return;
        skipBlur.current = true;
        finish();
      }}
      onBlur={() => {
        if (!skipBlur.current) finish();
        skipBlur.current = false;
      }}
    />
  );
}
