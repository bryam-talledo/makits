import { Check, Copy, Download } from 'lucide-react';
import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { useCopy } from '../../shared/copy';
import { downloadBlob } from '../../shared/files';
import type { Locale } from '../../shared/i18n';
import { useSaved } from '../../shared/storage';
import { texts as sharedTexts } from '../../shared/texts';
import { codeFormats, isCodeFormat, proseFormats, spaceModes, transform, type SpaceMode, type TextFormat } from './processor';
import { texts } from './texts';
import './transform-text.css';

interface Choices {
  format: TextFormat;
  spaces: SpaceMode;
}

const DEFAULTS: Choices = { format: 'none', spaces: 'extra' };

/** Lo guardado puede ser de una versión anterior: lo que no se reconozca vuelve a lo normal. */
const restore = ({ format, spaces }: Partial<Choices>): Choices => ({
  format: [...proseFormats, ...codeFormats].find((item) => item === format) ?? DEFAULTS.format,
  spaces: spaceModes.find((item) => item === spaces) ?? DEFAULTS.spaces,
});

export default function TransformText({ locale }: { locale: Locale }) {
  const t = texts[locale];
  const shared = sharedTexts[locale];
  const [text, setText] = useState('');
  const [choices, setChoices] = useSaved('transform-text', DEFAULTS, restore);
  const { format, spaces } = choices;
  const { copied, failed, copy, reset } = useCopy();
  const textarea = useRef<HTMLTextAreaElement>(null);
  // Con un texto muy largo, escribir va primero y el resultado llega después.
  const settled = useDeferredValue(text);
  const result = useMemo(() => transform(settled, format, spaces, locale), [settled, format, spaces, locale]);

  // Lo escrito antes de que React se active ya está en el campo: se recupera aquí.
  useEffect(() => {
    if (textarea.current?.value) setText(textarea.current.value);
  }, []);

  // El aviso de copiado deja de ser cierto en cuanto cambia algo.
  useEffect(reset, [result]);

  const formatChoices = (items: readonly TextFormat[]) => (
    <div className="choices">
      {items.map((item) => (
        <label key={item}>
          <input
            type="radio"
            name="format"
            autoComplete="off"
            checked={format === item}
            onChange={() => setChoices({ ...choices, format: item })}
          />
          {t.formats[item]}
        </label>
      ))}
    </div>
  );

  return (
    <div className="transform">
      <div className="transform-input">
        <div className="transform-head">
          <label htmlFor="transform-text">{t.label}</label>
          {text && (
            <button
              type="button"
              className="link"
              onClick={() => {
                setText('');
                textarea.current?.focus();
              }}
            >
              {t.clear}
            </button>
          )}
        </div>
        <textarea
          id="transform-text"
          ref={textarea}
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder={t.placeholder}
          spellCheck={false}
          autoComplete="off"
        />
      </div>

      <div className="transform-result">
        <div className="transform-head">
          <label htmlFor="transform-result">{t.result}</label>
          <div className="transform-actions">
            <button
              type="button"
              className="button button-primary"
              aria-label={copied ? shared.copied : t.copy}
              disabled={!result}
              onClick={() => copy(result)}
            >
              {copied ? <Check aria-hidden="true" strokeWidth={3} /> : <Copy aria-hidden="true" strokeWidth={2.5} />}
              {copied ? shared.copied : shared.copy}
            </button>
            <button
              type="button"
              className="button"
              aria-label={t.downloadResult}
              disabled={!result}
              onClick={() => downloadBlob(new Blob([result], { type: 'text/plain;charset=utf-8' }), `${t.fileName}.txt`)}
            >
              <Download aria-hidden="true" strokeWidth={2.5} />
              {t.download}
            </button>
          </div>
        </div>
        <p className="visually-hidden" role="status">{copied ? shared.copied : ''}</p>
        {failed && <p className="notice notice-error" role="alert">{shared.copyFailed}</p>}
        <textarea id="transform-result" value={result} placeholder={t.resultPlaceholder} readOnly spellCheck={false} autoComplete="off" />
      </div>

      <div className="transform-options">
        <fieldset>
          <legend>{t.prose}</legend>
          {formatChoices(proseFormats)}
        </fieldset>
        <fieldset>
          <legend>{t.code}</legend>
          {formatChoices(codeFormats)}
          <p className="help">{t.codeHelp}</p>
        </fieldset>
        {/* Los formatos para programar ya quitan los espacios: no hay nada que elegir */}
        <fieldset disabled={isCodeFormat(format)}>
          <legend>{t.spaces}</legend>
          <div className="choices">
            {spaceModes.map((mode) => (
              <label key={mode}>
                <input
                  type="radio"
                  name="spaces"
                  autoComplete="off"
                  checked={spaces === mode}
                  onChange={() => setChoices({ ...choices, spaces: mode })}
                />
                {t.spaceModes[mode]}
              </label>
            ))}
          </div>
        </fieldset>
      </div>
    </div>
  );
}
