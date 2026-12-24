import { Code, PenLine, Trash2 } from 'lucide-preact';
import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'preact/compat';
import { useCopy } from '../../shared/copy';
import { downloadBlob } from '../../shared/files';
import type { Locale } from '../../shared/i18n';
import { useSaved } from '../../shared/storage';
import { texts as sharedTexts } from '../../shared/texts';
import Checkbox from '../../shared/ui/Checkbox';
import CheckChoices from '../../shared/ui/CheckChoices';
import IconButton from '../../shared/ui/IconButton';
import { CopyNotice } from '../../shared/ui/Notices';
import RadioChoices from '../../shared/ui/RadioChoices';
import SplitBox, { SplitSide } from '../../shared/ui/SplitBox';
import { ResultButtons } from '../../shared/ui/TextBox';
import TextField from '../../shared/ui/TextField';
import {
  arrangeLines,
  codeFormats,
  isCodeFormat,
  lineOrders,
  modes,
  proseFormats,
  replaceText,
  spaceModes,
  transform,
  type LineOptions,
  type Mode,
  type SpaceMode,
  type TextFormat,
} from './processor';
import { texts } from './texts';
import './transform-text.css';

interface Choices extends LineOptions {
  /** El que se aplica. Dice también si es para escribir o para programar. */
  format: TextFormat;
  /** El último elegido del otro grupo, para volver a él. */
  otherFormat: TextFormat;
  spaces: SpaceMode;
}

const DEFAULTS: Choices = { format: 'none', otherFormat: 'snake', spaces: 'extra', order: 'keep', unique: false, noEmpty: false };

/** Lo guardado puede ser de una versión anterior: lo que no se reconozca vuelve a lo normal. */
const restore = ({ format: savedFormat, otherFormat, spaces, order, unique, noEmpty }: Partial<Choices>): Choices => {
  const format = [...proseFormats, ...codeFormats].find((item) => item === savedFormat) ?? DEFAULTS.format;
  return {
    format,
    otherFormat: isCodeFormat(format)
      ? (proseFormats.find((item) => item === otherFormat) ?? 'none')
      : (codeFormats.find((item) => item === otherFormat) ?? 'snake'),
    spaces: spaceModes.find((item) => item === spaces) ?? DEFAULTS.spaces,
    order: lineOrders.find((item) => item === order) ?? DEFAULTS.order,
    unique: unique === true,
    noEmpty: noEmpty === true,
  };
};

const modeIcons = { prose: PenLine, code: Code };

export default function TransformText({ locale }: { locale: Locale }) {
  const t = texts[locale];
  const shared = sharedTexts[locale];
  const [text, setText] = useState('');
  const [choices, setChoices] = useSaved('transform-text', DEFAULTS, restore);
  const { format, otherFormat, spaces, order, unique, noEmpty } = choices;
  const mode: Mode = isCodeFormat(format) ? 'code' : 'prose';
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
  // Para programar solo cuenta el formato: lo que no está a la vista no cambia el resultado.
  const result = useMemo(
    () =>
      isCodeFormat(format)
        ? transform(settled, format, spaces, locale)
        : arrangeLines(transform(replaced.text, format, spaces, locale), { order, unique, noEmpty }, locale),
    [settled, replaced, format, spaces, order, unique, noEmpty, locale],
  );

  // Lo escrito antes de que Preact se active ya está en el campo: se recupera aquí.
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
      <div className="transform-texts">
        <SplitBox>
          <SplitSide
            label={<label htmlFor="transform-text">{t.label}</label>}
            tools={
              <div className="icon-buttons">
                <IconButton
                  icon={Trash2}
                  label={t.clear}
                  title={t.clear}
                  disabled={!text}
                  onClick={() => {
                    setText('');
                    textarea.current?.focus();
                  }}
                />
              </div>
            }
          >
            <textarea
              id="transform-text"
              ref={textarea}
              value={text}
              onChange={(event) => setText(event.currentTarget.value)}
              placeholder={t.placeholder}
              spellcheck={false}
              autoComplete="off"
            />
          </SplitSide>
          <SplitSide
            isResult
            label={<label htmlFor="transform-result">{t.result}</label>}
            tools={
              <ResultButtons
                labels={{ copy: t.copy, copied: shared.copied, download: t.downloadResult }}
                disabled={!result}
                copied={copied !== null}
                onCopy={() => copy(result)}
                onDownload={() => downloadBlob(new Blob([result], { type: 'text/plain;charset=utf-8' }), `${t.fileName}.txt`)}
              />
            }
          >
            <textarea id="transform-result" value={result} placeholder={t.resultPlaceholder} readOnly spellcheck={false} autoComplete="off" />
          </SplitSide>
        </SplitBox>
        <CopyNotice done={copied && shared.copied} error={failed && shared.copyFailed} />
      </div>

      <div className="transform-options">
        <fieldset className="transform-mode">
          <legend className="visually-hidden">{t.mode}</legend>
          <RadioChoices
            name="mode"
            options={modes}
            value={mode}
            label={(item) => t.modes[item]}
            icon={(item) => modeIcons[item]}
            onChange={() => change({ format: otherFormat, otherFormat: format })}
          />
        </fieldset>
        {mode === 'code' ? (
          <fieldset className="transform-code">
            <legend>{t.codeFormat}</legend>
            {formatChoices(codeFormats)}
            <p className="help">{t.codeHelp}</p>
          </fieldset>
        ) : (
          <>
            <fieldset>
              <legend>{t.proseFormat}</legend>
              {formatChoices(proseFormats)}
            </fieldset>
            <fieldset>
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
              <CheckChoices
                options={['unique', 'noEmpty'] as const}
                checked={(key) => choices[key]}
                label={(key) => t[key]}
                onChange={(key, checked) => change({ [key]: checked })}
              />
            </fieldset>
            <fieldset className="transform-replace">
              <legend>{t.replace}</legend>
              <div>
                <TextField
                  id="transform-find"
                  label={t.find}
                  autoCapitalize="off"
                  spellcheck={false}
                  aria-describedby="transform-count"
                  value={find}
                  onChange={setFind}
                />
              </div>
              <div>
                <TextField
                  id="transform-replacement"
                  label={t.replaceWith}
                  autoCapitalize="off"
                  spellcheck={false}
                  value={replacement}
                  onChange={setReplacement}
                />
              </div>
              <Checkbox checked={matchCase} onChange={setMatchCase}>{t.matchCase}</Checkbox>
              <p className="help" id="transform-count">{find && text ? t.replacements(replaced.count) : t.replaceHelp}</p>
            </fieldset>
          </>
        )}
      </div>
    </div>
  );
}
