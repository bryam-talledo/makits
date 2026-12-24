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
import {
  arrangeLines,
  codeFormats,
  isCodeFormat,
  lineOrders,
  proseFormats,
  replaceText,
  spaceModes,
  transform,
  type LineOptions,
  type SpaceMode,
  type TextFormat,
} from './processor';
import { texts } from './texts';
import './transform-text.css';

interface Choices extends LineOptions {
  format: TextFormat;
  spaces: SpaceMode;
}

const DEFAULTS: Choices = { format: 'none', spaces: 'extra', order: 'keep', unique: false, noEmpty: false };

/** Lo guardado puede ser de una versión anterior: lo que no se reconozca vuelve a lo normal. */
const restore = ({ format, spaces, order, unique, noEmpty }: Partial<Choices>): Choices => ({
  format: [...proseFormats, ...codeFormats].find((item) => item === format) ?? DEFAULTS.format,
  spaces: spaceModes.find((item) => item === spaces) ?? DEFAULTS.spaces,
  order: lineOrders.find((item) => item === order) ?? DEFAULTS.order,
  unique: unique === true,
  noEmpty: noEmpty === true,
});

export default function TransformText({ locale }: { locale: Locale }) {
  const t = texts[locale];
  const shared = sharedTexts[locale];
  const [text, setText] = useState('');
  const [choices, setChoices] = useSaved('transform-text', DEFAULTS, restore);
  const { format, spaces, order, unique, noEmpty } = choices;
  const change = (changes: Partial<Choices>) => setChoices({ ...choices, ...changes });
  // Lo que se busca es texto de la persona: no se guarda.
  const [find, setFind] = useState('');
  const [replacement, setReplacement] = useState('');
  const [matchCase, setMatchCase] = useState(false);
  const { copied, failed, copy, reset } = useCopy();
  const textarea = useRef<HTMLTextAreaElement>(null);
  // Con un texto muy largo, escribir va primero y el resultado llega después.
  const settled = useDeferredValue(text);
  const replaced = useMemo(() => replaceText(settled, find, replacement, matchCase), [settled, find, replacement, matchCase]);
  const result = useMemo(
    () => arrangeLines(transform(replaced.text, format, spaces, locale), { order, unique, noEmpty }, locale),
    [replaced, format, spaces, order, unique, noEmpty, locale],
  );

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
      onChange={(item) => change({ format: item })}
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
            onChange={(mode) => change({ spaces: mode })}
          />
        </fieldset>
        <fieldset>
          <legend>{t.lines}</legend>
          <RadioChoices
            name="order"
            options={lineOrders}
            value={order}
            label={(item) => t.lineOrders[item]}
            onChange={(item) => change({ order: item })}
          />
          <div className="choices">
            {(['unique', 'noEmpty'] as const).map((key) => (
              <label key={key}>
                <input type="checkbox" autoComplete="off" checked={choices[key]} onChange={(event) => change({ [key]: event.target.checked })} />
                {t[key]}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="transform-replace">
          <legend>{t.replace}</legend>
          <div>
            <label htmlFor="transform-find">{t.find}</label>
            <input
              id="transform-find"
              className="field"
              type="text"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              aria-describedby="transform-count"
              value={find}
              onChange={(event) => setFind(event.target.value)}
            />
          </div>
          <div>
            <label htmlFor="transform-replacement">{t.replaceWith}</label>
            <input
              id="transform-replacement"
              className="field"
              type="text"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              value={replacement}
              onChange={(event) => setReplacement(event.target.value)}
            />
          </div>
          <label className="check">
            <input type="checkbox" autoComplete="off" checked={matchCase} onChange={(event) => setMatchCase(event.target.checked)} />
            {t.matchCase}
          </label>
          <p className="help" id="transform-count">{find && text ? t.replacements(replaced.count) : t.replaceHelp}</p>
        </fieldset>
      </div>
    </div>
  );
}
