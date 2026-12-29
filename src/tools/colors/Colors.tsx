import { Check, Copy } from 'lucide-preact';
import { useEffect, useState } from 'preact/compat';
import { formatColor, formats, toHex, type Rgb } from '../../shared/color';
import { useCopy } from '../../shared/copy';
import type { Locale } from '../../shared/i18n';
import { load, save } from '../../shared/storage';
import { texts as sharedTexts } from '../../shared/texts';
import SoftButton from '../../shared/ui/SoftButton';
import { CopyNotice } from '../../shared/ui/Notices';
import TextField from '../../shared/ui/TextField';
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
            onChange={(event) => change(event.currentTarget.value)}
          />
        </div>

        <div className="color-codes">
          <TextField id="color-code" label={t.code} help={t.help} error={invalid && t.invalid} autoCapitalize="off" spellcheck={false} value={code} onChange={change} />

          <h2 className="visually-hidden">{t.codes}</h2>
          <dl>
            {formats.map((format) => {
              const value = formatColor(color, format);
              return (
                <div key={format}>
                  <dt>{format}</dt>
                  <dd>
                    <span>{value}</span>
                    <SoftButton icon={copied === format ? Check : Copy} aria-label={t.copyCode(format)} onClick={() => copy(value, format)}>
                      {copied === format ? shared.copied : shared.copy}
                    </SoftButton>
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
