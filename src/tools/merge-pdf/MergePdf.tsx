import { useEffect, useRef, useState } from 'react';
import { downloadBlob, dragHasFiles, isPdf, withoutExtension } from '../../shared/files';
import { formatBytes } from '../../shared/format';
import type { Locale } from '../../shared/i18n';
import { discardWorker, inspectFiles, mergeFiles, prepareWorker } from '../../shared/pdf/client';
import type { PdfInfo, PdfProblem } from '../../shared/pdf/document';
import { texts as pdfTexts } from '../../shared/pdf/texts';
import { texts as sharedTexts } from '../../shared/texts';
import '../../shared/pdf/pdf.css';
import { texts } from './texts';
import './merge-pdf.css';

interface Item {
  id: number;
  file: File;
  /** Color del relleno: acompaña al archivo aunque cambie de posición. */
  tone: number;
  info?: PdfInfo;
  problem?: PdfProblem;
}

const TONES = 5;

let nextId = 0;

export default function MergePdf({ locale, initialFiles }: { locale: Locale; initialFiles?: File[] }) {
  const t = { ...pdfTexts[locale], ...texts[locale] };
  const [items, setItems] = useState<Item[]>([]);
  const [progress, setProgress] = useState<number | null>(null);
  const [result, setResult] = useState<Blob | null>(null);
  const [error, setError] = useState('');
  const [announcement, setAnnouncement] = useState('');
  const [dropping, setDropping] = useState(false);
  const [dragged, setDragged] = useState<number | null>(null);
  const picker = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const lifetime = useRef<AbortController>(new AbortController());
  const merging = useRef<AbortController | null>(null);

  useEffect(() => {
    lifetime.current = new AbortController();
    prepareWorker();
    if (initialFiles?.length) addFiles(initialFiles);
    return () => {
      lifetime.current.abort();
      merging.current?.abort();
      discardWorker();
    };
  }, []);

  const busy = progress !== null;
  const usable = items.filter((item) => item.info);
  const reading = items.some((item) => !item.info && !item.problem);
  const blocked = items.some((item) => item.problem);
  const pages = usable.reduce((total, item) => total + item.info!.pages, 0);
  /** El del primer archivo de la lista, más la acción. */
  const fileName = items[0] ? `${withoutExtension(items[0].file.name)}-${t.suffix}.pdf` : '';
  const ready = items.length >= 2 && !reading && !blocked;

  /** Cualquier cambio en la lista deja obsoleto el PDF ya generado. */
  function change(update: (current: Item[]) => Item[]) {
    setResult(null);
    setError('');
    setItems(update);
  }

  function addFiles(files: File[]) {
    if (merging.current) return;
    const pdfs = files.filter(isPdf);
    const added = pdfs.map((file) => ({ id: nextId, file, tone: nextId++ % TONES }));
    change((current) => [...current, ...added]);
    if (pdfs.length < files.length) {
      setError(
        pdfs.length === 0
          ? t.onlyPdf
          : t.skipped(files.length - pdfs.length),
      );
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

  function move(from: number, to: number) {
    if (busy || to < 0 || to >= items.length || from === to) return;
    const next = [...items];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item!);
    change(() => next);
    setAnnouncement(t.moved(item!.file.name, to + 1, next.length));
  }

  function moveWithButton(index: number, step: -1 | 1) {
    move(index, index + step);
    // Reordenar el DOM puede quitar el foco; se devuelve al mismo botón.
    const id = items[index]!.id;
    requestAnimationFrame(() =>
      list.current?.querySelector<HTMLElement>(`[data-move="${id}:${step}"]`)?.focus(),
    );
  }

  function remove(item: Item) {
    change((current) => current.filter(({ id }) => id !== item.id));
    setAnnouncement(t.removed(item.file.name));
    requestAnimationFrame(() => document.getElementById('merge-add')?.focus());
  }

  async function merge() {
    const controller = new AbortController();
    merging.current = controller;
    setError('');
    setResult(null);
    setProgress(0);
    try {
      const blob = await mergeFiles(items.map((item) => item.file), controller.signal, setProgress);
      setResult(blob);
      downloadBlob(blob, fileName);
    } catch {
      if (!controller.signal.aborted) {
        setError(t.mergeFailed);
      }
    } finally {
      merging.current = null;
      setProgress(null);
    }
  }

  const addButton = (label: string, className: string) => (
    <button
      type="button"
      id="merge-add"
      className={className}
      disabled={busy}
      onClick={() => picker.current?.click()}
    >
      {label}
    </button>
  );

  const failure = error && <p className="notice notice-error" role="alert">{error}</p>;

  return (
    <div
      className={`merge ${dropping ? 'is-dragging' : ''}`}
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
        addFiles(Array.from(event.dataTransfer.files));
      }}
    >
      <input
        ref={picker}
        type="file"
        accept=".pdf,application/pdf"
        multiple
        hidden
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          event.target.value = '';
          addFiles(files);
        }}
      />
      <p className="visually-hidden" role="status">{announcement}</p>

      {items.length === 0 ? (
        <>
          <div className="pdf-empty">
            <p className="pdf-empty-title">
              <span className="only-mouse">{t.dropHere}</span>
              <span className="only-touch">{t.chooseHere}</span>
            </p>
            {addButton(t.choose, 'button button-primary')}
            <p>{sharedTexts[locale].privacy}</p>
          </div>
          {failure}
        </>
      ) : (
        <>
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

          <ol className="merge-list" ref={list}>
            {items.map((item, index) => {
              const { name, size } = item.file;
              return (
                <li
                  key={item.id}
                  className={dragged === index ? 'is-moving' : undefined}
                  draggable={!busy}
                  onDragStart={(event) => {
                    event.dataTransfer.effectAllowed = 'move';
                    event.dataTransfer.setData('text/plain', '');
                    setDragged(index);
                  }}
                  onDragEnter={() => {
                    if (dragged === null || dragged === index) return;
                    move(dragged, index);
                    setDragged(index);
                  }}
                  onDragOver={(event) => dragged !== null && event.preventDefault()}
                  onDrop={(event) => dragged !== null && event.preventDefault()}
                  onDragEnd={() => setDragged(null)}
                >
                  <span className={`merge-tone tone-${item.tone}`} aria-hidden="true" />
                  <div className="merge-file">
                    <strong>{name}</strong>
                    {item.problem ? (
                      <span className="merge-problem">{t[item.problem]}</span>
                    ) : (
                      <span>
                        {item.info ? `${t.pages(item.info.pages)}, ` : ''}
                        {formatBytes(locale, size)}
                      </span>
                    )}
                    {item.info?.signed && (
                      <span>{t.signed}</span>
                    )}
                    {item.info?.form && (
                      <span>{t.form}</span>
                    )}
                  </div>
                  <div className="icon-buttons">
                    {([-1, 1] as const).map((step) => (
                      <button
                        key={step}
                        type="button"
                        data-move={`${item.id}:${step}`}
                        aria-label={step < 0 ? t.up(name) : t.down(name)}
                        aria-disabled={busy || !items[index + step]}
                        onClick={() => moveWithButton(index, step)}
                      >
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path d={step < 0 ? 'M5 15l7-7 7 7' : 'M5 9l7 7 7-7'} />
                        </svg>
                      </button>
                    ))}
                    <button type="button" aria-label={t.remove(name)} disabled={busy} onClick={() => remove(item)}>
                      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
                    </button>
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="action-bar">
            <div className="actions">
              {busy ? (
                <button type="button" className="button" onClick={() => merging.current?.abort()}>
                  {t.cancel}
                </button>
              ) : (
                <button type="button" className="button button-primary" disabled={!ready} onClick={merge}>
                  {t.merge}
                </button>
              )}
              {addButton(t.add, 'button')}
            </div>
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
              <p className="notice notice-done" role="status">
                <span>{t.done}: {t.pages(pages)}, {formatBytes(locale, result.size)}.</span>
                <button type="button" className="link" onClick={() => downloadBlob(result, fileName)}>
                  {t.downloadAgain}
                </button>
              </p>
            )}
            {failure}
          </div>
        </>
      )}
    </div>
  );
}
