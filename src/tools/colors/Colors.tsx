import { useEffect, useState } from 'react';
import { formatColor, formats, toHex, type Rgb } from '../../shared/color';
import { useCopy } from '../../shared/copy';
import type { Locale } from '../../shared/i18n';
import { CopyNotice } from '../../shared/Notices';
import { load, save } from '../../shared/storage';
import { texts as sharedTexts } from '../../shared/texts';
import Contrast from './Contrast';
import { parseColor } from './processor';
import { texts } from './texts';
import './colors.css';

const START: Rgb = [201, 179, 247];

export default function Colors({ locale }: { locale: Locale }) {
  const t = texts[locale];
  const shared = sharedTexts[locale];
  const [color, setColor] = useState<Rgb>(START);
  // Lo escrito va aparte del color: a medio escribir todavía no es un código válido.
  const [code, setCode] = useState(toHex(START));
  const { copied, failed, copy, reset } = useCopy();
  const invalid = code.trim() !== '' && !parseColor(code);

  // Vuelve al último color usado.
  useEffect(() => {
    const saved = load('color');
    const last = typeof saved === 'string' ? parseColor(saved) : null;
    if (!last) return;
    setColor(last);
    setCode(toHex(last));
  }, []);

  function change(text: string) {
    setCode(text);
    const parsed = parseColor(text);
    if (!parsed) return;
    setColor(parsed);
    save('color', toHex(parsed));
    reset();
  }

  return (
    <>
      <div className="color">
        <div className="color-pick">
          <label className="label" htmlFor="color-picker">{t.pick}</label>
          <input
            id="color-picker"
            type="color"
            autoComplete="off"
            value={toHex(color)}
            onChange={(event) => change(event.target.value)}
          />
        </div>

        <div className="color-codes">
          <label className="label" htmlFor="color-code">{t.code}</label>
          <input
            id="color-code"
            className="field"
            type="text"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            value={code}
            aria-invalid={invalid}
            aria-describedby="color-help"
            onChange={(event) => change(event.target.value)}
          />
          <p id="color-help" className={invalid ? 'help notice-error' : 'help'}>{invalid ? t.invalid : t.help}</p>

          <h2 className="visually-hidden">{t.codes}</h2>
          <dl>
            {formats.map((format) => {
              const value = formatColor(color, format);
              return (
                <div key={format}>
                  <dt>{format}</dt>
                  <dd>
                    <span>{value}</span>
                    <button type="button" className="button" aria-label={t.copyCode(format)} onClick={() => copy(value, format)}>
                      {copied === format ? shared.copied : shared.copy}
                    </button>
                  </dd>
                </div>
              );
            })}
          </dl>
          <CopyNotice done={copied && t.copiedStatus(copied)} error={failed && shared.copyFailed} />
        </div>
      </div>
      <Contrast locale={locale} color={color} />
    </>
  );
}
