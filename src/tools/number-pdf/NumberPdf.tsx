import { useEffect, useState } from 'preact/compat';
import type { Locale } from '../../shared/i18n';
import { numberFile } from '../../shared/pdf/client';
import JobBar from '../../shared/pdf/JobBar';
import OnePdf, { type OpenedPdf } from '../../shared/pdf/OnePdf';
import { numberMargins, numberSizes, spots, type NumberSize, type Spot } from '../../shared/pdf/options';
import { texts as pdfTexts } from '../../shared/pdf/texts';
import { useSaved } from '../../shared/storage';
import IconButton from '../../shared/ui/IconButton';
import { Left, Right } from '../../shared/ui/icons';
import RadioChoices from '../../shared/ui/RadioChoices';
import TextField from '../../shared/ui/TextField';
import { lowestFirst, MAX_NUMBER, numberPages, orders, parseWhole, styles, usualFirst, type Order, type Style } from './processor';
import { texts } from './texts';
import './number-pdf.css';

/** Lado mayor con el que se dibuja la página, en píxeles. */
const DETAIL = 1400;

/** Lo que se recuerda. El orden y desde dónde se numera dependen de cada PDF. */
interface Choices {
  spot: Spot;
  style: Style;
  size: NumberSize;
}

const sizes = Object.keys(numberSizes) as NumberSize[];
const DEFAULTS: Choices = { spot: 'bottom-center', style: 'plain', size: 'normal' };

const restore = ({ spot, style, size }: Partial<Choices>): Choices => ({
  spot: spots.find((item) => item === spot) ?? DEFAULTS.spot,
  style: styles.find((item) => item === style) ?? DEFAULTS.style,
  size: sizes.find((item) => item === size) ?? DEFAULTS.size,
});

export default function NumberPdf({ locale, initialFile }: { locale: Locale; initialFile?: File }) {
  return (
    <OnePdf locale={locale} initialFile={initialFile} inPlace>
      {(pdf) => <Numbers pdf={pdf} locale={locale} />}
    </OnePdf>
  );
}

function Numbers({ pdf, locale }: { pdf: OpenedPdf; locale: Locale }) {
  const t = texts[locale];
  const { page: pageLabel } = pdfTexts[locale];
  const [choices, setChoices] = useSaved('number-pdf', DEFAULTS, restore);
  const { spot, style, size } = choices;
  const [order, setOrder] = useState<Order>('up');
  const [fromText, setFromText] = useState('1');
  /** Null mientras no se escriba otro: entonces depende del orden y de dónde se empieza. */
  const [firstText, setFirstText] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [image, setImage] = useState<{ page: number; url: string } | null>(null);
  const [failed, setFailed] = useState(false);
  /** Ancho entre alto de la página que se ve. */
  const [shape, setShape] = useState(Math.SQRT1_2);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!pdf.preview) return;
    let active = true;
    setFailed(false);
    pdf.preview.draw(page, DETAIL).then((url) => active && setImage({ page, url }), () => active && setFailed(true));
    return () => {
      active = false;
    };
  }, [pdf.preview, page]);

  const from = parseWhole(fromText, 1, pdf.pages);
  // Mientras un campo se corrige, la hoja sigue mostrando algo con sentido.
  const start = from ?? 1;
  const usual = usualFirst(pdf.pages, start, order);
  const minFirst = lowestFirst(pdf.pages, start, order);
  const chosenFirst = firstText === null ? usual : parseWhole(firstText, minFirst, MAX_NUMBER);
  const valid = from !== null && chosenFirst !== null;
  const { numbers, first, last, highest } = numberPages(pdf.pages, start, chosenFirst ?? usual, order);

  const write = (number: number, as: Style) =>
    as === 'plain' ? String(number) : as === 'total' ? `${number} / ${highest}` : t.words(number, highest);
  const labels = numbers.map((number) => (number === null ? '' : write(number, style)));
  const label = labels[page]!;

  /** Al invertir, los números son los mismos: el último pasa a ser el primero. */
  function changeOrder(next: Order) {
    if (next === order) return;
    setOrder(next);
    setFirstText(firstText === null || chosenFirst === null ? null : String(last));
  }

  function changeFrom(text: string) {
    setFromText(text);
    // Se muestra dónde empieza: así se ve qué cambió.
    const next = parseWhole(text, 1, pdf.pages);
    if (next) setPage(next - 1);
  }

  return (
    <div className="number">
      <div className="number-view">
        <div className="number-pages">
          <div className="icon-buttons">
            {([-1, 1] as const).map((step) => (
              <IconButton
                key={step}
                icon={step < 0 ? Left : Right}
                label={step < 0 ? t.previous : t.next}
                disabled={busy || page + step < 0 || page + step >= pdf.pages}
                onClick={() => setPage(page + step)}
              />
            ))}
          </div>
          <p role="status">{pageLabel(page + 1)} / {pdf.pages}</p>
        </div>
        <div
          className="number-sheet"
          role="radiogroup"
          aria-label={t.place}
          style={{
            '--forma': shape,
            '--letra-numero': `${numberSizes[size] * 100}cqmin`,
            '--lado': `${numberMargins.side * 100}cqmin`,
            '--orilla': `${numberMargins.edge * 100}cqmin`,
          }}
        >
          {image?.page === page && (
            <img
              src={image.url}
              alt=""
              draggable={false}
              onLoad={({ currentTarget }) => setShape(currentTarget.naturalWidth / currentTarget.naturalHeight)}
            />
          )}
          {failed && <p>{t.noPreview}</p>}
          {spots.map((item) => (
            <label key={item} className="number-spot" data-spot={item}>
              <input
                type="radio"
                name="number-spot"
                autoComplete="off"
                aria-label={t.spots[item]}
                checked={item === spot}
                disabled={busy}
                onChange={() => setChoices({ ...choices, spot: item })}
              />
              {item === spot && label ? <span className="number-text">{label}</span> : <span className="number-dot" />}
            </label>
          ))}
        </div>
        <p className="help">{label ? t.placeHelp : t.without}</p>
      </div>

      <div className="number-options">
        <fieldset disabled={busy}>
          <legend>{t.style}</legend>
          <RadioChoices name="number-style" options={styles} value={style} label={(item) => write(numbers[start - 1]!, item)} onChange={(item) => setChoices({ ...choices, style: item })} />
        </fieldset>
        <fieldset disabled={busy}>
          <legend>{t.order}</legend>
          <RadioChoices name="number-order" options={orders} value={order} label={(item) => (item === order ? t.range(first, last) : t.range(last, first))} onChange={changeOrder} />
        </fieldset>
        <fieldset disabled={busy}>
          <legend>{t.size}</legend>
          <RadioChoices name="number-size" options={sizes} value={size} label={(item) => t.sizes[item]} onChange={(item) => setChoices({ ...choices, size: item })} />
        </fieldset>
        <div className="number-from">
          <div>
            <TextField
              id="number-from"
              type="number"
              inputMode="numeric"
              label={t.from}
              min={1}
              max={pdf.pages}
              disabled={busy}
              error={from === null && t.wrongFrom(pdf.pages)}
              value={fromText}
              onChange={changeFrom}
            />
          </div>
          <div>
            <TextField
              id="number-first"
              type="number"
              inputMode="numeric"
              label={t.first}
              min={minFirst}
              max={MAX_NUMBER}
              disabled={busy}
              error={chosenFirst === null && t.wrongNumber(minFirst, MAX_NUMBER)}
              value={firstText ?? String(usual)}
              onChange={setFirstText}
            />
          </div>
        </div>
        {pdf.pages > 1 && from !== null && <p className="help">{from > 1 ? t.skipped(from) : t.skipHelp}</p>}
      </div>

      <JobBar
        locale={locale}
        request={JSON.stringify([labels, spot, size, valid])}
        work={(signal) => numberFile(pdf.file, { labels, spot, size }, signal)}
        fileName={`${pdf.name}-${t.suffix}.pdf`}
        label={t.save}
        done={t.done}
        disabled={!valid}
        onBusy={setBusy}
      />
    </div>
  );
}
