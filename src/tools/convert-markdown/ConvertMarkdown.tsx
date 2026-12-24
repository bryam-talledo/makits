import { Printer, Trash2 } from 'lucide-preact';
import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'preact/compat';
import { useCopy } from '../../shared/copy';
import { downloadBlob, withoutExtension } from '../../shared/files';
import type { Locale } from '../../shared/i18n';
import { decodeText, MAX_FILE_BYTES } from '../../shared/read-text';
import { texts as sharedTexts } from '../../shared/texts';
import Button from '../../shared/ui/Button';
import FilePicker from '../../shared/ui/FilePicker';
import { CopyNotice, ErrorNotice } from '../../shared/ui/Notices';
import RadioChoices from '../../shared/ui/RadioChoices';
import SoftButton from '../../shared/ui/SoftButton';
import TextBox, { ResultButtons } from '../../shared/ui/TextBox';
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

  // Lo escrito antes de que Preact se active ya está en el campo: se recupera aquí.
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
        <TextBox label={<label htmlFor="markdown-text">{t.label}</label>}>
          <textarea
            id="markdown-text"
            ref={textarea}
            value={text}
            onChange={(event) => setText(event.currentTarget.value)}
            placeholder={t.placeholder}
            spellcheck={false}
            autoComplete="off"
          />
        </TextBox>
        <div className="actions">
          <Button onClick={() => picker.current?.click()}>{t.open}</Button>
          <SoftButton icon={Trash2} onClick={clear} disabled={!text}>{t.clear}</SoftButton>
          <FilePicker ref={picker} accept=".md,.markdown,.txt,text/markdown,text/plain" onFiles={openFirst} />
        </div>
        <ErrorNotice>{error}</ErrorNotice>
      </div>

      <div className="markdown-result">
        <fieldset className="markdown-views">
          <legend>{t.result}</legend>
          <RadioChoices name="view" options={views} value={view} label={(item) => t.views[item]} onChange={setView} />
        </fieldset>
        <CopyNotice done={copied && shared.copied} error={failed && shared.copyFailed} />
        <TextBox
          className={view === 'preview' ? 'is-page' : 'is-result'}
          label={<span>{t.views[view]}</span>}
          actions={
            view === 'preview' ? (
              <SoftButton icon={Printer} disabled={!result} onClick={print}>{t.pdf}</SoftButton>
            ) : (
              <ResultButtons
                labels={{ copy: t.copy, copied: shared.copied, download: t.downloadResult }}
                disabled={!result}
                copied={copied !== null}
                onCopy={() => copy(result)}
                onDownload={download}
              />
            )
          }
        >
          {view !== 'preview' ? (
            <textarea className={`is-${view}`} aria-label={t.views[view]} value={result} placeholder={t.empty} readOnly spellcheck={false} autoComplete="off" />
          ) : result ? (
            // Es seguro: toHtml escapa todo lo escrito y solo pone etiquetas propias.
            <div className="markdown-page" role="region" aria-label={t.views.preview} tabIndex={0} dangerouslySetInnerHTML={{ __html: result }} />
          ) : (
            <p className="markdown-page is-empty">{t.empty}</p>
          )}
        </TextBox>
        <p className="help">{t.help[view]}</p>
      </div>
    </div>
  );
}
