import { formatDuration } from '../../shared/format';
import type { Locale } from '../../shared/i18n';
import { crackSeconds, entropy, strength, type Strength } from './processor';
import { texts } from './texts';

const YEAR = 365.25 * 86400;
const UNIVERSE_AGE = 13.8e9 * YEAR;

/** Qué tan difícil es adivinar una clave entre todas las que podían salir. */
export default function Meter({ locale, total, advice }: { locale: Locale; total: number; advice: Record<Strength, string> }) {
  const t = texts[locale];
  const level = strength(total);
  const seconds = crackSeconds(total);
  const time =
    seconds < 1 ? t.underSecond
    : seconds < 1e6 * YEAR ? formatDuration(locale, seconds)
    : seconds < UNIVERSE_AGE ? t.overMillionYears
    : t.overUniverse;

  return (
    <div className="password-meter" data-strength={level}>
      {/* SVG y no un estilo en línea: la CSP bloquea los que vienen en el HTML. Se llena a los 100 bits. */}
      <svg aria-hidden="true">
        <rect width={`${Math.min(100, Math.round(entropy(total)))}%`} height="100%" />
      </svg>
      <p className="password-strength">{advice[level]}</p>
      <p className="password-time">{t.crackTime} <strong>{time}</strong></p>
    </div>
  );
}
