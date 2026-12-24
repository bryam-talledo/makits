import { FolderOpen, Printer, Trash2 } from 'lucide-preact';
import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'preact/compat';
import { useCopy } from '../../shared/copy';
import { downloadBlob, withoutExtension } from '../../shared/files';
import type { Locale } from '../../shared/i18n';
import { decodeText, MAX_FILE_BYTES } from '../../shared/read-text';
import { texts as sharedTexts } from '../../shared/texts';
import FilePicker from '../../shared/ui/FilePicker';
import IconButton from '../../shared/ui/IconButton';
import { CopyNotice, ErrorNotice } from '../../shared/ui/Notices';
import RadioChoices from '../../shared/ui/RadioChoices';
import SoftButton from '../../shared/ui/SoftButton';
import SplitBox, { SplitSide } from '../../shared/ui/SplitBox';
import { ResultButtons } from '../../shared/ui/TextBox';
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
    <div className="markdown" {...dropProps}>
      <FilePicker ref={picker} accept=".md,.markdown,.txt,text/markdown,text/plain" onFiles={openFirst} />
      <SplitBox>
        <SplitSide
          className={dropping ? 'is-dropping' : ''}
          label={<label htmlFor="markdown-text">{t.label}</label>}
          note={text && fileName}
          tools={
            <div className="icon-buttons">
              <IconButton icon={FolderOpen} label={t.open} title={t.open} onClick={() => picker.current?.click()} />
              <IconButton icon={Trash2} label={t.clear} title={t.clear} disabled={!text} onClick={clear} />
            </div>
          }
        >
          <textarea
            id="markdown-text"
            ref={textarea}
            value={text}
            onChange={(event) => setText(event.currentTarget.value)}
            placeholder={t.placeholder}
            spellcheck={false}
            autoComplete="off"
          />
        </SplitSide>

        <SplitSide
          className="markdown-result"
          isResult={view !== 'preview'}
          label={<span>{t.result}</span>}
          tools={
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
          <fieldset className="markdown-views">
            <legend className="visually-hidden">{t.result}</legend>
            <RadioChoices name="view" options={views} value={view} label={(item) => t.views[item]} onChange={setView} />
          </fieldset>
          {view !== 'preview' ? (
            <textarea className={`is-${view}`} aria-label={t.views[view]} value={result} placeholder={t.empty} readOnly spellcheck={false} autoComplete="off" />
          ) : result ? (
            // Es seguro: toHtml escapa todo lo escrito y solo pone etiquetas propias.
            <div className="markdown-page" role="region" aria-label={t.views.preview} tabIndex={0} dangerouslySetInnerHTML={{ __html: result }} />
          ) : (
            <p className="markdown-page is-empty">{t.empty}</p>
          )}
        </SplitSide>
      </SplitBox>
      <ErrorNotice>{error}</ErrorNotice>
      <CopyNotice done={copied && shared.copied} error={failed && shared.copyFailed} />
      <p className="help">{t.help[view]}</p>
    </div>
  );
}
