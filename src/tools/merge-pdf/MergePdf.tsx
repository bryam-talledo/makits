import { useEffect, useRef, useState } from 'preact/compat';
import { isPdf, withoutExtension } from '../../shared/files';
import type { Locale } from '../../shared/i18n';
import NotSaved from '../../shared/NotSaved';
import { discardWorker, inspectFiles, mergeFiles, prepareWorker } from '../../shared/pdf/client';
import JobBar from '../../shared/pdf/JobBar';
import { texts as pdfTexts } from '../../shared/pdf/texts';
import { move, useDragToReorder } from '../../shared/reorder';
import Button from '../../shared/ui/Button';
import DropMore from '../../shared/ui/DropMore';
import DropZone from '../../shared/ui/DropZone';
import FilePicker from '../../shared/ui/FilePicker';
import { ErrorNotice } from '../../shared/ui/Notices';
import { refocusMove } from '../../shared/ui/RowButtons';
import { useFileDrop } from '../../shared/useFileDrop';
import MergeRow, { type Item } from './MergeRow';
import { texts } from './texts';
import './merge-pdf.css';

const TONES = 5;

let nextId = 0;

export default function MergePdf({ locale, initialFiles }: { locale: Locale; initialFiles?: File[] }) {
  const t = { ...pdfTexts[locale], ...texts[locale] };
  const [items, setItems] = useState<Item[]>([]);
  const [busy, setBusy] = useState(false);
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

  const { dropping, dropProps } = useFileDrop(addFiles);
  const rows = useDragToReorder(busy, place);
  const usable = items.filter((item) => item.info);
  const reading = items.some((item) => !item.info && !item.problem);
  const blocked = items.some((item) => item.problem);
  const pages = usable.reduce((total, item) => total + item.info!.pages, 0);
  /** El del primer archivo de la lista, más la acción. */
  const fileName = items[0] ? `${withoutExtension(items[0].file.name)}-${t.suffix}.pdf` : '';
  const ready = items.length >= 2 && !reading && !blocked;

  function change(update: (current: Item[]) => Item[]) {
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
    rows.animate();
    place(index, index + step);
    refocusMove(items[index]!.id, step);
  }

  function remove(item: Item) {
    rows.leave(items.indexOf(item), () => {
      change((current) => current.filter(({ id }) => id !== item.id));
      setAnnouncement(t.removed(item.file.name));
      requestAnimationFrame(() => document.getElementById('merge-add')?.focus());
    });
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
            <Button primary {...add}>{t.choose}</Button>
          </DropZone>
          {failure}
        </>
      ) : (
        <>
          <NotSaved locale={locale} />
          <DropMore label={t.add} hint={t.dropHere} {...add} />

          <ol className="merge-list file-list" ref={rows.list}>
            {items.map((item, index) => (
              <MergeRow
                key={item.id}
                locale={locale}
                item={item}
                busy={busy}
                canMove={(step) => Boolean(items[index + step])}
                onMove={(step) => moveWithButton(index, step)}
                onRemove={() => remove(item)}
                rowProps={rows.rowProps(index)}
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

          <JobBar
            locale={locale}
            work={(signal, onProgress) => mergeFiles(items.map((item) => item.file), signal, onProgress)}
            request={items.map((item) => item.id).join()}
            steps={items.length + 1}
            joined={items.length}
            fileName={fileName}
            label={t.merge}
            done={`${t.done}: ${t.pages(pages)}`}
            disabled={!ready}
            explain={() => t.mergeFailed}
            tell={(progress) => (progress < items.length ? t.merging(progress + 1, items.length) : t.preparing)}
            hint={
              <>
                {blocked && <p className="notice">{t.removeBroken}</p>}
                {items.length === 1 && !blocked && <p className="notice">{t.addAnother}</p>}
                {failure}
              </>
            }
            onBusy={(now) => {
              setBusy(now);
              setError('');
            }}
          />
        </>
      )}
    </div>
  );
}
