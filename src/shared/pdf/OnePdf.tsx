import { useEffect, useRef, useState, type ReactNode } from 'react';
import { dragHasFiles, isPdf, withoutExtension } from '../files';
import type { Locale } from '../i18n';
import { texts as sharedTexts } from '../texts';
import { discardWorker, inspectFiles, prepareWorker } from './client';
import type { PdfInfo } from './document';
import { openPreview, preparePreview, type Preview } from './preview';
import { texts } from './texts';
import './pdf.css';

export interface OpenedPdf {
  file: File;
  /** Nombre sin la extensión, para nombrar lo que se descargue. */
  name: string;
  pages: number;
  preview: Preview | null;
}

/** Abre un PDF, comprueba que se pueda usar y se lo entrega a la herramienta. */
export default function OnePdf({
  locale,
  initialFile,
  children,
}: {
  locale: Locale;
  initialFile?: File;
  children: (pdf: OpenedPdf) => ReactNode;
}) {
  const t = texts[locale];
  const [opened, setOpened] = useState<{ id: number; file: File; info: PdfInfo } | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [reading, setReading] = useState(false);
  const [error, setError] = useState('');
  const [dropping, setDropping] = useState(false);
  const picker = useRef<HTMLInputElement>(null);
  const current = useRef<AbortController | null>(null);
  const lastId = useRef(0);

  useEffect(() => {
    prepareWorker();
    preparePreview();
    if (initialFile) void open([initialFile]);
    return () => {
      current.current?.abort();
      discardWorker();
    };
  }, []);

  useEffect(() => () => preview?.close(), [preview]);

  async function open(files: File[]) {
    if (!files.length) return;
    const file = files[0]!;
    if (files.length > 1 || !isPdf(file)) return setError(t.onePdf);
    current.current?.abort();
    const controller = new AbortController();
    current.current = controller;
    const { signal } = controller;
    setError('');
    setReading(true);
    try {
      let found: PdfInfo | undefined;
      await inspectFiles([file], signal, (message) => {
        if (message.type === 'inspected') found = message.info;
        if (message.type === 'rejected') setError(t[message.problem]);
      });
      if (!found) return;
      setPreview(null);
      setOpened({ id: ++lastId.current, file, info: found });
      openPreview(file).then(
        (next) => (signal.aborted ? next.close() : setPreview(next)),
        () => {},
      );
    } catch {
      if (!signal.aborted) setError(t.readFailed);
    } finally {
      if (current.current === controller) setReading(false);
    }
  }

  const button = (label: string, className: string) => (
    <button type="button" className={className} disabled={reading} onClick={() => picker.current?.click()}>
      {label}
    </button>
  );

  return (
    <div
      className={dropping ? 'is-dragging' : undefined}
      onDragOver={(event) => {
        if (!dragHasFiles(event)) return;
        event.preventDefault();
        setDropping(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDropping(false);
      }}
      onDrop={(event) => {
        if (!dragHasFiles(event)) return;
        event.preventDefault();
        setDropping(false);
        void open(Array.from(event.dataTransfer.files));
      }}
    >
      <input
        ref={picker}
        type="file"
        accept=".pdf,application/pdf"
        hidden
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          event.target.value = '';
          void open(files);
        }}
      />
      {opened ? (
        <>
          <div className="pdf-file">
            <p>
              <strong>{opened.file.name}</strong> <span>{t.pages(opened.info.pages)}</span>
            </p>
            {button(t.changeFile, 'link')}
          </div>
          {opened.info.signed && <p className="help">{t.newSigned}</p>}
          {opened.info.form && <p className="help">{t.newForm}</p>}
        </>
      ) : (
        <div className="pdf-empty">
          <p className="pdf-empty-title" role="status">
            {reading ? (
              t.readingFile
            ) : (
              <>
                <span className="only-mouse">{t.dropOne}</span>
                <span className="only-touch">{t.chooseOne}</span>
              </>
            )}
          </p>
          {button(t.chooseFile, 'button button-primary')}
          <p>{sharedTexts[locale].privacy}</p>
        </div>
      )}
      {error && <p className="notice notice-error" role="alert">{error}</p>}
      {/* La clave reinicia la herramienta al cambiar de archivo */}
      {opened && (
        <div key={opened.id}>
          {children({ file: opened.file, name: withoutExtension(opened.file.name), pages: opened.info.pages, preview })}
        </div>
      )}
    </div>
  );
}
