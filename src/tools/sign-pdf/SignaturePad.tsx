import { useEffect, useRef, useState } from 'react';
import FilePicker from '../../shared/FilePicker';
import type { Locale } from '../../shared/i18n';
import { ErrorNotice } from '../../shared/Notices';
import RadioChoices from '../../shared/RadioChoices';
import type { Point, Stroke } from './processor';
import { drawStrokes, signatureFromPhoto, signatureFromStrokes, type Signature } from './signature';
import { texts } from './texts';

const inks = { blue: '#1b2f8f', black: '#111111' };
type Ink = keyof typeof inks;

/** Donde se dibuja la firma, o se saca de una foto. No se guarda en ningún sitio. */
export default function SignaturePad({ locale, onDone }: { locale: Locale; onDone: (signature: Signature) => void }) {
  const t = texts[locale];
  const canvas = useRef<HTMLCanvasElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const drawing = useRef<number | null>(null);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [ink, setInk] = useState<Ink>('blue');
  const [error, setError] = useState('');

  useEffect(() => {
    const element = canvas.current!;
    const paint = () => {
      const scale = Math.max(1, devicePixelRatio);
      element.width = element.clientWidth * scale;
      element.height = element.clientHeight * scale;
      drawStrokes(element.getContext('2d')!, strokes, element.width, inks[ink]);
    };
    paint();
    const observer = new ResizeObserver(paint);
    observer.observe(element);
    return () => observer.disconnect();
  }, [strokes, ink]);

  function pointOf({ clientX, clientY }: { clientX: number; clientY: number }): Point {
    const { left, top, width } = canvas.current!.getBoundingClientRect();
    return [(clientX - left) / width, (clientY - top) / width];
  }

  async function finish(work: Promise<Signature | null>, empty: string) {
    setError('');
    const signature = await work.catch(() => null);
    if (signature) onDone(signature);
    else setError(empty);
  }

  return (
    <div className="sign-pad">
      <h2 className="label" id="sign-pad-title">{t.draw}</h2>
      <canvas
        ref={canvas}
        role="img"
        aria-labelledby="sign-pad-title"
        onPointerDown={(event) => {
          if (drawing.current !== null || event.button) return;
          drawing.current = event.pointerId;
          event.currentTarget.setPointerCapture(event.pointerId);
          const point = pointOf(event);
          setStrokes((current) => [...current, [point]]);
        }}
        onPointerMove={(event) => {
          if (drawing.current !== event.pointerId) return;
          // El navegador junta varios movimientos en uno: con todos, la curva sale suave.
          const events = event.nativeEvent.getCoalescedEvents?.() ?? [];
          const points = (events.length ? events : [event]).map(pointOf);
          setStrokes((current) => [...current.slice(0, -1), [...current.at(-1)!, ...points]]);
        }}
        onPointerUp={() => (drawing.current = null)}
        onPointerCancel={() => (drawing.current = null)}
      />
      <div className="sign-pad-row">
        <RadioChoices name="ink" options={Object.keys(inks) as Ink[]} value={ink} label={(item) => t.inks[item]} onChange={setInk} />
        <button type="button" className="link" disabled={!strokes.length} onClick={() => setStrokes(strokes.slice(0, -1))}>{t.undo}</button>
        <button type="button" className="link" disabled={!strokes.length} onClick={() => setStrokes([])}>{t.clear}</button>
      </div>
      <div className="actions">
        <button
          type="button"
          className="button button-primary"
          disabled={!strokes.length}
          onClick={() => void finish(signatureFromStrokes(strokes, inks[ink]), t.photoFailed)}
        >
          {t.use}
        </button>
        <button type="button" className="button" onClick={() => picker.current?.click()}>{t.photo}</button>
      </div>
      <FilePicker ref={picker} accept="image/*" onFiles={([file]) => file && void finish(signatureFromPhoto(file), t.photoFailed)} />
      <ErrorNotice>{error}</ErrorNotice>
      <p className="help">{t.photoHelp}</p>
    </div>
  );
}
