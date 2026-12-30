import { ArrowRight } from 'lucide-preact';
import { useLayoutEffect, useRef } from 'preact/compat';
import { formatBytes, formatPercent } from '../format';
import type { Locale } from '../i18n';
import { lessMotion } from '../motion';
import { difference } from './difference';
import Press from './Press';
import { texts } from './texts';
import './compression.css';

/** Cuánto pesa ahora y cuánto pesaría, con las dos cifras y una barra que las compara. */
export default function WeightChange({ locale, before, after, progress, unknown = false }: {
  locale: Locale;
  before: number;
  /** Aún no se sabe: se está calculando. */
  after?: number;
  /** De 0 a 1, mientras se calcula. */
  progress: number;
  /** No se va a saber: falló o falta algo por elegir. */
  unknown?: boolean;
}) {
  const t = texts[locale];
  const known = after !== undefined;
  const change = known ? difference(before, after) : 0;
  const figure = useRef<HTMLElement>(null);
  const shown = useRef(before);

  // La cifra cuenta hasta el peso nuevo. Se pinta con CSS desde data-count: el texto ya es el final,
  // así quien usa un lector de pantalla no oye cada paso.
  useLayoutEffect(() => {
    if (after === undefined) return;
    const element = figure.current!;
    const from = shown.current;
    shown.current = after;
    if (from === after || lessMotion()) return;
    let frame = 0;
    const start = performance.now();
    const count = (now: number) => {
      const time = Math.max(0, Math.min(1, (now - start - 200) / 450));
      if (time === 1) return element.removeAttribute('data-count');
      element.dataset.count = formatBytes(locale, Math.round(from + (after - from) * time));
      frame = requestAnimationFrame(count);
    };
    count(start);
    return () => {
      cancelAnimationFrame(frame);
      element.removeAttribute('data-count');
    };
  }, [after]);

  return (
    <div className="compress-weight">
      <Press ratio={known ? after / before : undefined} />
      <p><span>{t.now}</span> <strong>{formatBytes(locale, before)}</strong></p>
      <ArrowRight aria-hidden="true" strokeWidth={3} />
      <p role="status">
        <span>{t.after}</span>{' '}
        <strong ref={figure}>{known ? formatBytes(locale, after) : unknown ? '?' : '…'}</strong>
        {known && <em>{change === 0 ? t.same : change < 0 ? t.less(formatPercent(locale, -change)) : t.more(formatPercent(locale, change))}</em>}
        {/* Oculto a los lectores de pantalla: leerían cada avance */}
        {!known && !unknown && <em aria-hidden="true">{t.calculating} {formatPercent(locale, progress)}</em>}
      </p>
      {/* El recuadro entero es lo que pesa ahora; lo pintado, lo que quedaría */}
      <div className="compress-bar" aria-hidden="true">
        {/* Se estira con scale, que no obliga a redibujar. Aunque quede muy poco, algo se ve */}
        <span style={{ scale: `${known ? Math.max(0.03, Math.min(1, after / before)) : 1} 1` }} />
      </div>
    </div>
  );
}
