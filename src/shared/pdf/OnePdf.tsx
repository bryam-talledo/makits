import { FileUp } from 'lucide-preact';
import { useEffect, useRef, useState, type ReactNode } from 'preact/compat';
import { isPdf, withoutExtension } from '../files';
import type { Locale } from '../i18n';
import NotSaved from '../NotSaved';
import Button from '../ui/Button';
import DropZone from '../ui/DropZone';
import FilePicker from '../ui/FilePicker';
import { ErrorNotice } from '../ui/Notices';
import SoftButton from '../ui/SoftButton';
import { useFileDrop } from '../useFileDrop';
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
  /** El visor no pudo con este PDF: `preview` ya no llegará. */
  noPreview: boolean;
  /** Ancho entre alto de cada página. Vacío si no se sabe. */
  shapes: number[];
  /** Pide contraseña: aún no se sabe nada más de él. Solo llega con `allowLocked`. */
  locked: boolean;
}

/** Abre un PDF, comprueba que se pueda usar y se lo entrega a la herramienta. */
export default function OnePdf({
  locale,
  initialFile,
  allowLocked = false,
  inPlace = false,
  showsPages = true,
  children,
}: {
  locale: Locale;
  initialFile?: File;
  allowLocked?: boolean;
  /** Cambia el mismo PDF en vez de copiar sus páginas a otro: los campos siguen funcionando. */
  inPlace?: boolean;
  /** Dibuja las páginas. Si no, el visor (medio mega) ni se descarga y `preview` es siempre null. */
  showsPages?: boolean;
  children: (pdf: OpenedPdf) => ReactNode;
}) {
  const t = texts[locale];
  const [opened, setOpened] = useState<{ id: number; file: File; info: PdfInfo; locked: boolean } | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [noPreview, setNoPreview] = useState(false);
  const [reading, setReading] = useState(false);
  const [error, setError] = useState('');
  const picker = useRef<HTMLInputElement>(null);
  const current = useRef<AbortController | null>(null);
  const lastId = useRef(0);
  const { dropping, dropProps } = useFileDrop((files) => void open(files));

  useEffect(() => {
    prepareWorker();
    if (showsPages) preparePreview();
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
      let locked = false;
      await inspectFiles([file], signal, (message) => {
        if (message.type === 'inspected') found = message.info;
        if (message.type !== 'rejected') return;
        locked = allowLocked && message.problem === 'encrypted';
        if (locked) found = { pages: 0, signed: false, form: false, shapes: [] };
        else setError(t[message.problem]);
      });
      if (!found) return;
      setPreview(null);
      setNoPreview(false);
      setOpened({ id: ++lastId.current, file, info: found, locked });
      if (locked || !showsPages) return;
      openPreview(file).then(
        (next) => (signal.aborted ? next.close() : setPreview(next)),
        () => signal.aborted || setNoPreview(true),
      );
    } catch {
      if (!signal.aborted) setError(t.readFailed);
    } finally {
      if (current.current === controller) setReading(false);
    }
  }

  const choose = () => picker.current?.click();

  return (
    <div className={dropping ? 'is-dragging' : undefined} {...dropProps}>
      <FilePicker ref={picker} accept=".pdf,application/pdf" onFiles={(files) => void open(files)} />
      {opened ? (
        <>
          <NotSaved locale={locale} />
          <div className="pdf-file">
            <p>
              <strong>{opened.file.name}</strong> {!opened.locked && <span>{t.pages(opened.info.pages)}</span>}
            </p>
            <SoftButton icon={FileUp} disabled={reading} onClick={choose}>{t.changeFile}</SoftButton>
          </div>
          {opened.info.signed && <p className="help">{t.newSigned}</p>}
          {opened.info.form && !inPlace && <p className="help">{t.newForm}</p>}
        </>
      ) : (
        <DropZone locale={locale} mouse={t.dropOne} touch={t.chooseOne} opening={reading && t.readingFile}>
          <Button primary disabled={reading} onClick={choose}>{t.chooseFile}</Button>
        </DropZone>
      )}
      <ErrorNotice>{error}</ErrorNotice>
      {/* La clave reinicia la herramienta al cambiar de archivo */}
      {opened && (
        <div key={opened.id}>
          {children({ file: opened.file, name: withoutExtension(opened.file.name), pages: opened.info.pages, preview, noPreview, shapes: opened.info.shapes, locked: opened.locked })}
        </div>
      )}
    </div>
  );
}
