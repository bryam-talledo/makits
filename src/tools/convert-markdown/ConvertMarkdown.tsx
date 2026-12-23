import { Check, Copy, Download, Printer } from 'lucide-react';
import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { useCopy } from '../../shared/copy';
import FilePicker from '../../shared/FilePicker';
import { downloadBlob, withoutExtension } from '../../shared/files';
import type { Locale } from '../../shared/i18n';
import { CopyNotice, ErrorNotice } from '../../shared/Notices';
import RadioChoices from '../../shared/RadioChoices';
import { decodeText, MAX_FILE_BYTES } from '../../shared/read-text';
import { texts as sharedTexts } from '../../shared/texts';
import { useFileDrop } from '../../shared/useFileDrop';
import { toHtml, toHtmlPage, toText } from './processor';
import { texts } from './texts';
import './convert-markdown.css';

const views = ['preview', 'html', 'text'] as const;
export type View = (typeof views)[number];

const convert: Record<View, (markdown: string) => string> = {
  preview: (markdown) => toHtml(markdown, true),
  html: (markdown) => toHtml(markdown),
  text: toText,
};

export default function ConvertMarkdown({ locale, initialFile }: { locale: Locale; initialFile?: File }) {
  const t = texts[locale];
  const shared = sharedTexts[locale];
  const [text, setText] = useState('');
  const [fileName, setFileName] = useState('');
  const [view, setView] = useState<View>('preview');
  const [error, setError] = useState('');
  const { copied, failed, copy, reset } = useCopy();
  const textarea = useRef<HTMLTextAreaElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const openFirst = ([file]: File[]) => file && void openFile(file);
  const { dropping, dropProps } = useFileDrop(openFirst);
  // Con un texto muy largo, escribir va primero y el resultado llega después.
  const settled = useDeferredValue(text);
  const result = useMemo(() => convert[view](settled), [settled, view]);
  const name = `${fileName ? withoutExtension(fileName) : t.fileName}-${t.suffix}`;

  // Lo escrito antes de que React se active ya está en el campo: se recupera aquí.
  useEffect(() => {
    if (initialFile) void openFile(initialFile);
    else if (textarea.current?.value) setText(textarea.current.value);
  }, []);

  // El aviso de copiado deja de ser cierto en cuanto cambia algo.
  useEffect(reset, [result]);

  async function openFile(file: File) {
    setError('');
    if (file.size > MAX_FILE_BYTES) return setError(t.tooBig);
    try {
      const content = decodeText(new Uint8Array(await file.arrayBuffer()));
      if (content === null) return setError(t.notText);
      setText(content);
      setFileName(file.name);
    } catch {
      setError(t.unreadable);
    }
  }

  function clear() {
    setText('');
    setFileName('');
    setError('');
    textarea.current?.focus();
  }

  /** El navegador propone como nombre del PDF el título de la página. */
  function print() {
    const title = document.title;
    addEventListener('afterprint', () => (document.title = title), { once: true });
    document.title = name;
    window.print();
  }

  function download() {
    const [content, type, extension] =
      view === 'html' ? [toHtmlPage(text, name), 'text/html', 'html'] : [toText(text), 'text/plain', 'txt'];
    downloadBlob(new Blob([content], { type: `${type};charset=utf-8` }), `${name}.${extension}`);
  }

  return (
    <div className={`markdown ${dropping ? 'is-dragging' : ''}`} {...dropProps}>
      <div className="markdown-input">
        <label className="label" htmlFor="markdown-text">{t.label}</label>
        <textarea
          id="markdown-text"
          ref={textarea}
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder={t.placeholder}
          spellCheck={false}
          autoComplete="off"
        />
        <div className="actions">
          <button type="button" className="button" onClick={() => picker.current?.click()}>{t.open}</button>
          <button type="button" className="button button-quiet" onClick={clear} disabled={!text}>{t.clear}</button>
          <FilePicker ref={picker} accept=".md,.markdown,.txt,text/markdown,text/plain" onFiles={openFirst} />
        </div>
        <ErrorNotice>{error}</ErrorNotice>
      </div>

      <div className="markdown-result">
        <fieldset className="markdown-views">
          <legend>{t.result}</legend>
          <RadioChoices name="view" options={views} value={view} label={(item) => t.views[item]} onChange={setView} />
        </fieldset>
        <div className="markdown-actions">
          {view === 'preview' ? (
            <button type="button" className="button button-primary" disabled={!result} onClick={print}>
              <Printer aria-hidden="true" strokeWidth={2.5} />
              {t.pdf}
            </button>
          ) : (
            <>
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
              <button type="button" className="button" aria-label={t.downloadResult} disabled={!result} onClick={download}>
                <Download aria-hidden="true" strokeWidth={2.5} />
                {t.download}
              </button>
            </>
          )}
        </div>
        <CopyNotice done={copied && shared.copied} error={failed && shared.copyFailed} />
        {view !== 'preview' ? (
          <textarea className={`is-${view}`} aria-label={t.views[view]} value={result} placeholder={t.empty} readOnly spellCheck={false} autoComplete="off" />
        ) : result ? (
          // Es seguro: toHtml escapa todo lo escrito y solo pone etiquetas propias.
          <div className="markdown-page" role="region" aria-label={t.views.preview} tabIndex={0} dangerouslySetInnerHTML={{ __html: result }} />
        ) : (
          <p className="markdown-page is-empty">{t.empty}</p>
        )}
        <p className="help">{t.help[view]}</p>
      </div>
    </div>
  );
}
