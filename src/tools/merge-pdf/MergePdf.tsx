import { useEffect, useRef, useState } from 'react';
import DropMore from '../../shared/DropMore';
import DropZone from '../../shared/DropZone';
import FilePicker from '../../shared/FilePicker';
import { isPdf, withoutExtension } from '../../shared/files';
import type { Locale } from '../../shared/i18n';
import { ErrorNotice } from '../../shared/Notices';
import NotSaved from '../../shared/NotSaved';
import { discardWorker, inspectFiles, mergeFiles, prepareWorker } from '../../shared/pdf/client';
import Downloaded from '../../shared/pdf/Downloaded';
import { texts as pdfTexts } from '../../shared/pdf/texts';
import { useJob } from '../../shared/pdf/useJob';
import { move, useDragToReorder } from '../../shared/reorder';
import { refocusMove } from '../../shared/RowButtons';
import { useFileDrop } from '../../shared/useFileDrop';
import ResultActions from '../../shared/ResultActions';
import { toFiles } from '../../shared/result-files';
import MergeRow, { type Item } from './MergeRow';
import { texts } from './texts';
import './merge-pdf.css';

const TONES = 5;

let nextId = 0;

export default function MergePdf({ locale, initialFiles }: { locale: Locale; initialFiles?: File[] }) {
  const t = { ...pdfTexts[locale], ...texts[locale] };
  const [items, setItems] = useState<Item[]>([]);
  const { progress, result, downloaded, make, download, cancel, discard } = useJob();
  const [error, setError] = useState('');
  const [announcement, setAnnouncement] = useState('');
  const picker = useRef<HTMLInputElement>(null);
  const lifetime = useRef<AbortController>(new AbortController());

  useEffect(() => {
    lifetime.current = new AbortController();
    prepareWorker();
    if (initialFiles?.length) addFiles(initialFiles);
    return () => {
      lifetime.current.abort();
      discardWorker();
    };
  }, []);

  const busy = progress !== null;
  const { dropping, dropProps } = useFileDrop(addFiles);
  const rowProps = useDragToReorder(busy, place);
  const usable = items.filter((item) => item.info);
  const reading = items.some((item) => !item.info && !item.problem);
  const blocked = items.some((item) => item.problem);
  const pages = usable.reduce((total, item) => total + item.info!.pages, 0);
  /** El del primer archivo de la lista, más la acción. */
  const fileName = items[0] ? `${withoutExtension(items[0].file.name)}-${t.suffix}.pdf` : '';
  const ready = items.length >= 2 && !reading && !blocked;

  /** Cualquier cambio en la lista deja obsoleto el PDF ya generado. */
  function change(update: (current: Item[]) => Item[]) {
    discard();
    setError('');
    setItems(update);
  }

  function addFiles(files: File[]) {
    if (busy) return;
    const pdfs = files.filter(isPdf);
    const added = pdfs.map((file) => ({ id: nextId, file, tone: nextId++ % TONES }));
    change((current) => [...current, ...added]);
    if (pdfs.length < files.length) {
      setError(pdfs.length === 0 ? t.onlyPdf : t.skipped(files.length - pdfs.length));
    }
    if (!added.length) return;

    const patch = (index: number, data: Partial<Item>) =>
      setItems((current) =>
        current.map((item) => (item.id === added[index]!.id ? { ...item, ...data } : item)),
      );
    inspectFiles(pdfs, lifetime.current.signal, (message) => {
      if (message.type === 'inspected') patch(message.index, { info: message.info });
      if (message.type === 'rejected') patch(message.index, { problem: message.problem });
    }).catch(() => {
      if (lifetime.current.signal.aborted) return;
      // Falló el worker, no el PDF: culpar al archivo confundiría.
      const ids = new Set(added.map((item) => item.id));
      setItems((current) => current.filter((item) => !ids.has(item.id) || item.info || item.problem));
      setError(t.readFailed);
    });
  }

  function place(from: number, to: number) {
    if (busy || to < 0 || to >= items.length || from === to) return;
    change(() => move(items, from, to));
    setAnnouncement(t.moved(items[from]!.file.name, to + 1, items.length));
  }

  function moveWithButton(index: number, step: -1 | 1) {
    place(index, index + step);
    refocusMove(items[index]!.id, step);
  }

  function remove(item: Item) {
    change((current) => current.filter(({ id }) => id !== item.id));
    setAnnouncement(t.removed(item.file.name));
    requestAnimationFrame(() => document.getElementById('merge-add')?.focus());
  }

  /** Null si se canceló o falló. */
  async function merge(): Promise<Blob | null> {
    setError('');
    const files = items.map((item) => item.file);
    try {
      return await make((signal, onProgress) => mergeFiles(files, signal, onProgress));
    } catch {
      setError(t.mergeFailed);
      return null;
    }
  }

  async function mergeAndDownload() {
    const blob = await merge();
    if (blob) download(blob, fileName);
  }

  async function getFiles() {
    const blob = await merge();
    return blob && toFiles(blob, fileName);
  }

  /** Lo llevan los dos recuadros: al quitar un archivo, el foco vuelve al que esté a la vista. */
  const add = { id: 'merge-add', disabled: busy, onClick: () => picker.current?.click() };
  const failure = <ErrorNotice>{error}</ErrorNotice>;

  return (
    <div className={`merge ${dropping ? 'is-dragging' : ''}`} {...dropProps}>
      <FilePicker ref={picker} accept=".pdf,application/pdf" multiple onFiles={addFiles} />
      <p className="visually-hidden" role="status">{announcement}</p>

      {items.length === 0 ? (
        <>
          <DropZone locale={locale} mouse={t.dropHere} touch={t.chooseHere}>
            <button type="button" className="button button-primary" {...add}>{t.choose}</button>
          </DropZone>
          {failure}
        </>
      ) : (
        <>
          <NotSaved locale={locale} />
          <DropMore label={t.add} hint={t.dropHere} {...add} />

          <ol className="merge-list">
            {items.map((item, index) => (
              <MergeRow
                key={item.id}
                locale={locale}
                item={item}
                busy={busy}
                canMove={(step) => Boolean(items[index + step])}
                onMove={(step) => moveWithButton(index, step)}
                onRemove={() => remove(item)}
                rowProps={rowProps(index)}
              />
            ))}
          </ol>

          <div className="roll" aria-hidden="true">
            {items.map((item) => (
              <span
                key={item.id}
                className={`roll-slice tone-${item.tone}`}
                style={{ flexGrow: item.info?.pages ?? 1 }}
              />
            ))}
          </div>
          <p className="roll-caption">
            {reading ? t.reading : t.finalPages(pages)}
          </p>

          <div className="action-bar">
            <div className="actions">
              {busy ? (
                <button type="button" className="button" onClick={cancel}>
                  {t.cancel}
                </button>
              ) : (
                <button type="button" className="button button-primary" disabled={!ready} onClick={() => void mergeAndDownload()}>
                  {t.merge}
                </button>
              )}
            </div>
            <ResultActions locale={locale} getFiles={getFiles} hidden={!ready || busy} />
            {busy && (
              <p className="notice" role="status">
                {progress < items.length
                  ? t.merging(progress + 1, items.length)
                  : t.preparing}
                <progress max={items.length + 1} value={progress} />
              </p>
            )}
            {!busy && blocked && <p className="notice">{t.removeBroken}</p>}
            {!busy && items.length === 1 && !blocked && <p className="notice">{t.addAnother}</p>}
            {result && (
              <Downloaded locale={locale} result={result} fileName={fileName} done={`${t.done}: ${t.pages(pages)}`} again={downloaded} />
            )}
            {failure}
          </div>
        </>
      )}
    </div>
  );
}
