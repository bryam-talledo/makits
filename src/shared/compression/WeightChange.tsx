import { ArrowRight } from 'lucide-preact';
import { formatBytes, formatPercent } from '../format';
import type { Locale } from '../i18n';
import { difference } from './difference';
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

  return (
    <div className="compress-weight">
      <p><span>{t.now}</span> <strong>{formatBytes(locale, before)}</strong></p>
      <ArrowRight aria-hidden="true" strokeWidth={3} />
      <p role="status">
        <span>{t.after}</span>{' '}
        <strong>{known ? formatBytes(locale, after) : unknown ? '?' : '…'}</strong>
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
