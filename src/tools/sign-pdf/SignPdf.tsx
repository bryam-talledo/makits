import { Files, PenLine, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import type { Locale } from '../../shared/i18n';
import { stampFile } from '../../shared/pdf/client';
import JobBar from '../../shared/pdf/JobBar';
import OnePdf, { type OpenedPdf } from '../../shared/pdf/OnePdf';
import { texts as pdfTexts } from '../../shared/pdf/texts';
import SoftButton from '../../shared/SoftButton';
import { keepInside, resize, START, WIDTHS, type Place } from './processor';
import type { Signature } from './signature';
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
const ARROWS: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
const STEP = 0.01;

function Sign({ pdf, locale }: { pdf: OpenedPdf; locale: Locale }) {
  const t = texts[locale];
  const { page: pageLabel } = pdfTexts[locale];
  const [signature, setSignature] = useState<Signature | null>(null);
  // Se suele firmar al final.
  const [page, setPage] = useState(pdf.pages - 1);
  const [places, setPlaces] = useState<ReadonlyMap<number, Place>>(new Map());
  const [image, setImage] = useState<{ page: number; url: string } | null>(null);
  const [failed, setFailed] = useState(false);
  /** Alto entre ancho de la página que se ve. */
  const [pageRatio, setPageRatio] = useState(Math.SQRT2);
  const [busy, setBusy] = useState(false);
  const sheet = useRef<HTMLDivElement>(null);
  const grabbed = useRef<{ x: number; y: number; place: Place } | null>(null);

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
    // Al cambiar de firma, las que ya estaban puestas se quedan en su sitio.
    setPlaces(
      places.size
        ? new Map([...places].map(([at, old]) => [at, keepInside(old, next.ratio, pageRatio)]))
        : new Map([[page, keepInside(START, next.ratio, pageRatio)]]),
    );
  }

  function drag(event: PointerEvent) {
    if (!grabbed.current) return;
    const { width, height } = sheet.current!.getBoundingClientRect();
    const { x, y, place: from } = grabbed.current;
    put(keepInside({ ...from, left: from.left + (event.clientX - x) / width, top: from.top + (event.clientY - y) / height }, ratio, pageRatio));
  }

  function nudge(event: KeyboardEvent) {
    const arrow = ARROWS[event.key];
    if (!arrow || !place) return;
    event.preventDefault();
    put(keepInside({ ...place, left: place.left + arrow[0] * STEP, top: place.top + arrow[1] * STEP }, ratio, pageRatio));
  }

  if (!signature) return <SignaturePad locale={locale} onDone={use} />;

  const stamps = [...places].sort(([a], [b]) => a - b).map(([at, where]) => ({ page: at, ...where }));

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
        <SoftButton icon={PenLine} disabled={busy} onClick={() => setSignature(null)}>{t.change}</SoftButton>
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
        {place && (
          <button
            type="button"
            className="sign-mark"
            aria-label={t.mark}
            disabled={busy}
            style={{ left: `${place.left * 100}%`, top: `${place.top * 100}%`, width: `${place.width * 100}%`, aspectRatio: 1 / ratio }}
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId);
              grabbed.current = { x: event.clientX, y: event.clientY, place };
            }}
            onPointerMove={drag}
            onPointerUp={() => (grabbed.current = null)}
            onPointerCancel={() => (grabbed.current = null)}
            onKeyDown={nudge}
          >
            <img src={signature.url} alt="" draggable={false} />
          </button>
        )}
      </div>

      <div className="sign-options">
        {place ? (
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
        request={JSON.stringify([stamps, signature.url.length])}
        work={(signal) => stampFile(pdf.file, signature.bytes, stamps, signal)}
        fileName={`${pdf.name}-${t.suffix}.pdf`}
        label={t.action}
        done={t.done(stamps.length)}
        disabled={!stamps.length}
        onBusy={setBusy}
      />
      <p className="help">{t.note}</p>
    </div>
  );
}
