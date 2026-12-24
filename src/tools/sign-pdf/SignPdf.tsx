import { CalendarDays, Files, PenLine, Trash2, Type } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { formatDay } from '../../shared/format';
import type { Locale } from '../../shared/i18n';
import { stampFile } from '../../shared/pdf/client';
import JobBar from '../../shared/pdf/JobBar';
import OnePdf, { type OpenedPdf } from '../../shared/pdf/OnePdf';
import { texts as pdfTexts } from '../../shared/pdf/texts';
import RadioChoices from '../../shared/RadioChoices';
import SoftButton from '../../shared/SoftButton';
import Mark from './Mark';
import { keepInside, placeText, resize, START, TEXT_SIZES, WIDTHS, type Place } from './processor';
import { inks, textImage, type Ink, type Signature } from './signature';
import SignaturePad from './SignaturePad';
import { texts } from './texts';
import './sign-pdf.css';

export default function SignPdf({ locale, initialFile }: { locale: Locale; initialFile?: File }) {
  return (
    <OnePdf locale={locale} initialFile={initialFile} inPlace>
      {(pdf) => <Sign pdf={pdf} locale={locale} />}
    </OnePdf>
  );
}

/** Lado mayor con el que se dibuja la página, en píxeles. */
const DETAIL = 1400;
const MAX_TEXT = 120;

interface TextMark {
  id: number;
  page: number;
  text: string;
  ink: Ink;
  /** Alto de la línea, en partes del ancho de la página. */
  size: number;
  image: Signature;
  place: Place;
}

function Sign({ pdf, locale }: { pdf: OpenedPdf; locale: Locale }) {
  const t = texts[locale];
  const { page: pageLabel } = pdfTexts[locale];
  const [signature, setSignature] = useState<Signature | null>(null);
  /** Empieza por la firma: es lo que casi todos vienen a poner. */
  const [drawing, setDrawing] = useState(true);
  const [marks, setMarks] = useState<TextMark[]>([]);
  /** El texto que se está cambiando. Null es la firma. */
  const [selected, setSelected] = useState<number | null>(null);
  // Se suele firmar al final.
  const [page, setPage] = useState(pdf.pages - 1);
  const [places, setPlaces] = useState<ReadonlyMap<number, Place>>(new Map());
  const [image, setImage] = useState<{ page: number; url: string } | null>(null);
  const [failed, setFailed] = useState(false);
  /** Alto entre ancho de la página que se ve. */
  const [pageRatio, setPageRatio] = useState(Math.SQRT2);
  const [busy, setBusy] = useState(false);
  const sheet = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const nextId = useRef(1);

  useEffect(() => {
    if (!pdf.preview) return;
    let active = true;
    setFailed(false);
    pdf.preview.draw(page, DETAIL).then((url) => active && setImage({ page, url }), () => active && setFailed(true));
    return () => {
      active = false;
    };
  }, [pdf.preview, page]);

  const place = places.get(page);
  const ratio = signature?.ratio ?? 1;

  function put(next: Place | null) {
    const changed = new Map(places);
    if (next) changed.set(page, next);
    else changed.delete(page);
    setPlaces(changed);
  }

  function use(next: Signature) {
    setSignature(next);
    setDrawing(false);
    setSelected(null);
    // Al cambiar de firma, las que ya estaban puestas se quedan en su sitio.
    setPlaces(
      places.size
        ? new Map([...places].map(([at, old]) => [at, keepInside(old, next.ratio, pageRatio)]))
        : new Map([[page, keepInside(START, next.ratio, pageRatio)]]),
    );
  }

  /** Lo que aún no se ha escrito se ve como una guía. */
  const draw = (text: string, ink: Ink) => textImage(text.trim() ? text : t.textGuide, ink);

  function addText(text: string) {
    const image = draw(text, 'blue');
    // Uno debajo de otro, para que no se tapen.
    const top = 0.5 + (0.09 * (marks.filter((mark) => mark.page === page).length % 5)) / pageRatio;
    const id = nextId.current++;
    const size = TEXT_SIZES.normal;
    setMarks([...marks, { id, page, text, ink: 'blue', size, image, place: placeText({ left: 0.1, top }, size, image.ratio, pageRatio) }]);
    setSelected(id);
  }

  function changeText(id: number, changes: Partial<Pick<TextMark, 'text' | 'ink' | 'size'>> & { left?: number; top?: number }) {
    setMarks((current) =>
      current.map((mark) => {
        if (mark.id !== id) return mark;
        const next = { ...mark, ...changes };
        const image = next.text === mark.text && next.ink === mark.ink ? mark.image : draw(next.text, next.ink);
        const at = { left: changes.left ?? mark.place.left, top: changes.top ?? mark.place.top };
        return { id, page: mark.page, text: next.text, ink: next.ink, size: next.size, image, place: placeText(at, next.size, image.ratio, pageRatio) };
      }),
    );
  }

  const chosen = marks.find((mark) => mark.id === selected && mark.page === page);
  // Un texto recién puesto se escribe sin tener que tocar el campo.
  useEffect(() => {
    if (chosen && !chosen.text) field.current?.focus();
  }, [chosen?.id]);

  if (drawing) {
    return <SignaturePad locale={locale} skip={signature || marks.length ? t.back : t.onlyText} onDone={use} onSkip={() => setDrawing(false)} />;
  }

  const stamps = signature ? [...places].sort(([a], [b]) => a - b).map(([at, where]) => ({ page: at, ...where })) : [];
  const written = marks.filter((mark) => mark.text.trim());
  const images = [
    ...(signature && stamps.length ? [{ png: signature.bytes, stamps }] : []),
    ...written.map((mark) => ({ png: mark.image.bytes, stamps: [{ page: mark.page, ...mark.place }] })),
  ];
  const summary = !stamps.length ? t.onlyTexts(written.length)
    : t.done(stamps.length) + (written.length ? ` + ${t.texts(written.length)}` : '');

  return (
    <div className="sign">
      <div className="sign-pages">
        <div className="icon-buttons">
          {([-1, 1] as const).map((step) => (
            <button
              key={step}
              type="button"
              aria-label={step < 0 ? t.previous : t.next}
              disabled={busy || page + step < 0 || page + step >= pdf.pages}
              onClick={() => setPage(page + step)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d={step < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} /></svg>
            </button>
          ))}
        </div>
        <p role="status">{pageLabel(page + 1)} / {pdf.pages}</p>
        <SoftButton icon={PenLine} disabled={busy} onClick={() => setDrawing(true)}>{signature ? t.change : t.add}</SoftButton>
      </div>

      <div className="sign-sheet" ref={sheet} style={{ aspectRatio: 1 / pageRatio }}>
        {image?.page === page && (
          <img
            src={image.url}
            alt=""
            draggable={false}
            onLoad={({ currentTarget }) => setPageRatio(currentTarget.naturalHeight / currentTarget.naturalWidth)}
          />
        )}
        {failed && <p>{t.noPreview}</p>}
        {signature && place && (
          <Mark
            image={signature}
            place={place}
            label={t.mark}
            selected={!chosen}
            disabled={busy}
            sheet={sheet}
            onSelect={() => setSelected(null)}
            onMove={(left, top) => put(keepInside({ ...place, left, top }, ratio, pageRatio))}
          />
        )}
        {marks.filter((mark) => mark.page === page).map((mark) => (
          <Mark
            key={mark.id}
            image={mark.image}
            place={mark.place}
            label={t.textMark(mark.text || t.textGuide)}
            selected={mark === chosen}
            empty={!mark.text.trim()}
            disabled={busy}
            sheet={sheet}
            onSelect={() => setSelected(mark.id)}
            onMove={(left, top) => changeText(mark.id, { left, top })}
          />
        ))}
      </div>

      <div className="sign-add">
        <SoftButton icon={Type} disabled={busy} onClick={() => addText('')}>{t.addText}</SoftButton>
        <SoftButton icon={CalendarDays} disabled={busy} onClick={() => addText(formatDay(locale, Date.now()))}>{t.addDate}</SoftButton>
      </div>

      <div className="sign-options">
        {chosen ? (
          <>
            <div>
              <label className="label" htmlFor="sign-text">{t.text}</label>
              <input
                id="sign-text"
                ref={field}
                className="field"
                type="text"
                autoComplete="off"
                maxLength={MAX_TEXT}
                disabled={busy}
                value={chosen.text}
                onChange={(event) => changeText(chosen.id, { text: event.target.value })}
              />
            </div>
            <div>
              <label className="label" htmlFor="sign-text-size">{t.textSize}</label>
              <input
                id="sign-text-size"
                type="range"
                autoComplete="off"
                disabled={busy}
                min={TEXT_SIZES.min * 1000}
                max={TEXT_SIZES.max * 1000}
                value={chosen.size * 1000}
                onChange={(event) => changeText(chosen.id, { size: event.target.valueAsNumber / 1000 })}
              />
            </div>
            <RadioChoices
              name="text-ink"
              options={Object.keys(inks) as Ink[]}
              value={chosen.ink}
              label={(item) => t.inks[item]}
              onChange={(ink) => changeText(chosen.id, { ink })}
            />
            <p className="help">{t.textHelp}</p>
            <SoftButton icon={Trash2} disabled={busy} onClick={() => setMarks(marks.filter((mark) => mark !== chosen))}>{t.removeText}</SoftButton>
          </>
        ) : !signature ? null : place ? (
          <>
            <div>
              <label className="label" htmlFor="sign-size">{t.size}</label>
              <input
                id="sign-size"
                type="range"
                autoComplete="off"
                disabled={busy}
                min={WIDTHS[0] * 100}
                max={WIDTHS[1] * 100}
                value={place.width * 100}
                onChange={(event) => put(resize(place, event.target.valueAsNumber / 100, ratio, pageRatio))}
              />
            </div>
            <p className="help">{t.help}</p>
            <SoftButton icon={Trash2} disabled={busy} onClick={() => put(null)}>{t.remove}</SoftButton>
            {pdf.pages > 1 && stamps.length < pdf.pages && (
              <SoftButton
                icon={Files}
                disabled={busy}
                onClick={() => setPlaces(new Map(Array.from({ length: pdf.pages }, (_, index) => [index, place])))}
              >
                {t.everyPage}
              </SoftButton>
            )}
          </>
        ) : (
          <button
            type="button"
            className="button"
            disabled={busy}
            onClick={() => put(keepInside([...places.values()].at(-1) ?? START, ratio, pageRatio))}
          >
            {t.put}
          </button>
        )}
      </div>

      <JobBar
        locale={locale}
        request={JSON.stringify([stamps, signature?.url.length, written.map(({ id, page, text, ink, place }) => [id, page, text, ink, place])])}
        work={(signal) => stampFile(pdf.file, images, signal)}
        fileName={`${pdf.name}-${stamps.length ? t.suffix : t.textSuffix}.pdf`}
        label={stamps.length || !written.length ? t.action : t.textAction}
        done={summary}
        disabled={!images.length}
        onBusy={setBusy}
      />
      {signature && <p className="help">{t.note}</p>}
    </div>
  );
}
