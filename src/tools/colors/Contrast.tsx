import { ArrowLeftRight, Check, X } from 'lucide-preact';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/compat';
import { toHex, type Rgb } from '../../shared/color';
import { formatNumber } from '../../shared/format';
import type { Locale } from '../../shared/i18n';
import { load, save } from '../../shared/storage';
import SoftButton from '../../shared/ui/SoftButton';
import { contrast, parseColor, uses } from './processor';
import { texts } from './texts';

const WHITE: Rgb = [255, 255, 255];

/** Si un texto de un color se lee sobre un fondo del otro. */
export default function Contrast({ locale, color }: { locale: Locale; color: Rgb }) {
  const t = texts[locale];
  const [other, setOther] = useState<Rgb>(WHITE);
  const [code, setCode] = useState(toHex(WHITE));
  /** Al empezar, el color elegido es el del texto. */
  const [swapped, setSwapped] = useState(false);
  const sample = useRef<HTMLDivElement>(null);
  const invalid = code.trim() !== '' && !parseColor(code);
  const [text, background] = swapped ? [other, color] : [color, other];
  const ratio = contrast(color, other);

  useEffect(() => {
    const saved = load('contrast-color');
    const last = typeof saved === 'string' ? parseColor(saved) : null;
    if (!last) return;
    setOther(last);
    setCode(toHex(last));
  }, []);

  // Desde aquí y no en el HTML: la CSP bloquea los estilos que ya vienen escritos en él.
  useLayoutEffect(() => {
    sample.current!.style.color = toHex(text);
    sample.current!.style.backgroundColor = toHex(background);
  }, [text, background]);

  function change(value: string) {
    setCode(value);
    const parsed = parseColor(value);
    if (!parsed) return;
    setOther(parsed);
    save('contrast-color', toHex(parsed));
  }

  return (
    <section className="contrast" aria-labelledby="contrast">
      <h2 id="contrast">{t.contrast}</h2>
      <p className="help">{t.contrastHelp}</p>
      <div className="contrast-parts">
        <div>
          <label className="label" htmlFor="contrast-code">{swapped ? t.textColor : t.background}</label>
          <div className="contrast-other">
            <input
              type="color"
              autoComplete="off"
              aria-label={swapped ? t.pickText : t.pickBackground}
              value={toHex(other)}
              onChange={(event) => change(event.currentTarget.value)}
            />
            <input
              id="contrast-code"
              className="field"
              type="text"
              autoComplete="off"
              autoCapitalize="off"
              spellcheck={false}
              value={code}
              aria-invalid={invalid}
              aria-describedby={invalid ? 'contrast-invalid' : undefined}
              onChange={(event) => change(event.currentTarget.value)}
            />
          </div>
          {invalid && <p id="contrast-invalid" className="help notice-error">{t.invalid}</p>}
          <SoftButton icon={ArrowLeftRight} onClick={() => setSwapped(!swapped)}>{t.swap}</SoftButton>
        </div>

        <div className="contrast-sample" ref={sample}>
          <p>{t.sampleLarge}</p>
          <p>{t.sample}</p>
        </div>

        <div>
          {/* Hacia abajo: 4.499 no llega a 4.5 y no debe parecerlo */}
          <p className="contrast-ratio"><strong>{formatNumber(locale, Math.floor(ratio * 100) / 100, 2)}</strong> {t.toOne}</p>
          <dl>
            {uses.map(({ key, ...levels }) => (
              <div key={key}>
                <dt>{t.uses[key]}</dt>
                {(['AA', 'AAA'] as const).map((level) => {
                  const minimum = levels[level];
                  if (!minimum) return null;
                  const passes = ratio >= minimum;
                  return (
                    <dd key={level} data-passes={passes}>
                      {passes ? <Check aria-hidden="true" strokeWidth={3} /> : <X aria-hidden="true" strokeWidth={3} />}
                      {level} <span className="visually-hidden">{passes ? t.passes : t.fails}</span>
                    </dd>
                  );
                })}
              </div>
            ))}
          </dl>
          <p className="help">{t.levels}</p>
        </div>
      </div>
    </section>
  );
}
