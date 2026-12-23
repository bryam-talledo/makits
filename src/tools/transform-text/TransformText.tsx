import { Trash2 } from 'lucide-react';
import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { useCopy } from '../../shared/copy';
import { downloadBlob } from '../../shared/files';
import type { Locale } from '../../shared/i18n';
import { CopyNotice } from '../../shared/Notices';
import RadioChoices from '../../shared/RadioChoices';
import SoftButton from '../../shared/SoftButton';
import { useSaved } from '../../shared/storage';
import { texts as sharedTexts } from '../../shared/texts';
import TextBox, { ResultButtons } from '../../shared/TextBox';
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
    <RadioChoices
      name="format"
      options={items}
      value={format}
      label={(item) => t.formats[item]}
      onChange={(item) => setChoices({ ...choices, format: item })}
    />
  );

  return (
    <div className="transform">
      <TextBox
        className="transform-input"
        label={<label htmlFor="transform-text">{t.label}</label>}
        actions={
          text && (
            <SoftButton
              icon={Trash2}
              onClick={() => {
                setText('');
                textarea.current?.focus();
              }}
            >
              {t.clear}
            </SoftButton>
          )
        }
      >
        <textarea
          id="transform-text"
          ref={textarea}
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder={t.placeholder}
          spellCheck={false}
          autoComplete="off"
        />
      </TextBox>

      <div className="transform-result">
        <CopyNotice done={copied && shared.copied} error={failed && shared.copyFailed} />
        <TextBox
          className="is-result"
          label={<label htmlFor="transform-result">{t.result}</label>}
          actions={
            <ResultButtons
              labels={{ copy: t.copy, copied: shared.copied, download: t.downloadResult }}
              disabled={!result}
              copied={copied !== null}
              onCopy={() => copy(result)}
              onDownload={() => downloadBlob(new Blob([result], { type: 'text/plain;charset=utf-8' }), `${t.fileName}.txt`)}
            />
          }
        >
          <textarea id="transform-result" value={result} placeholder={t.resultPlaceholder} readOnly spellCheck={false} autoComplete="off" />
        </TextBox>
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
          <RadioChoices
            name="spaces"
            options={spaceModes}
            value={spaces}
            label={(mode) => t.spaceModes[mode]}
            onChange={(mode) => setChoices({ ...choices, spaces: mode })}
          />
        </fieldset>
      </div>
    </div>
  );
}
