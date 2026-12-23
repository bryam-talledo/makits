import { useEffect, useRef, useState } from 'react';
import { downloadBlob, dragHasFiles, isPdf } from '../../shared/files';
import { formatBytes, plural } from '../../shared/format';
import { discardWorker, inspectFiles, mergeFiles, prepareWorker } from './client';
import type { PdfInfo, PdfProblem } from './processor';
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
const OUTPUT_NAME = 'pdf-unido.pdf';

const PROBLEMS: Record<PdfProblem, string> = {
  encrypted: 'Está protegido con contraseña. Guarda una copia sin protección y vuelve a añadirla.',
  damaged: 'No se pudo leer. Comprueba que el PDF se abra bien en tu equipo.',
};

let nextId = 0;

export default function MergePdf({ initialFiles }: { initialFiles?: File[] }) {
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
          ? 'Aquí solo se pueden unir archivos PDF.'
          : `Se añadieron solo los PDF. ${plural(files.length - pdfs.length, 'archivo quedó', 'archivos quedaron')} fuera.`,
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
      setError('No se pudieron leer los archivos. Revisa tu conexión, recarga la página e inténtalo otra vez.');
    });
  }

  function move(from: number, to: number) {
    if (busy || to < 0 || to >= items.length || from === to) return;
    const next = [...items];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item!);
    change(() => next);
    setAnnouncement(`${item!.file.name}, posición ${to + 1} de ${next.length}`);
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
    setAnnouncement(`${item.file.name} se quitó de la lista`);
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
      downloadBlob(blob, OUTPUT_NAME);
    } catch {
      if (!controller.signal.aborted) {
        setError('No se pudo completar la unión. Prueba con menos archivos o con archivos más ligeros.');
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
          <div className="merge-empty">
            <p>
              <span className="only-mouse">Arrastra tus PDF aquí</span>
              <span className="only-touch">Elige los PDF que quieres unir</span>
            </p>
            {addButton('Elegir PDF', 'button button-primary')}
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
            {reading ? 'Leyendo los archivos' : `El PDF final tendrá ${plural(pages, 'página', 'páginas')}`}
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
                      <span className="merge-problem">{PROBLEMS[item.problem]}</span>
                    ) : (
                      <span>
                        {item.info ? `${plural(item.info.pages, 'página', 'páginas')}, ` : ''}
                        {formatBytes(size)}
                      </span>
                    )}
                    {item.info?.signed && (
                      <span>Tiene firma digital: dejará de ser válida en el PDF unido.</span>
                    )}
                    {item.info?.form && (
                      <span>Tiene campos rellenables: quizá no se puedan editar en el PDF unido.</span>
                    )}
                  </div>
                  <div className="merge-controls">
                    {([-1, 1] as const).map((step) => (
                      <button
                        key={step}
                        type="button"
                        data-move={`${item.id}:${step}`}
                        aria-label={`${step < 0 ? 'Subir' : 'Bajar'} ${name}`}
                        aria-disabled={busy || !items[index + step]}
                        onClick={() => moveWithButton(index, step)}
                      >
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path d={step < 0 ? 'M5 15l7-7 7 7' : 'M5 9l7 7 7-7'} />
                        </svg>
                      </button>
                    ))}
                    <button type="button" aria-label={`Quitar ${name}`} disabled={busy} onClick={() => remove(item)}>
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
                  Cancelar
                </button>
              ) : (
                <button type="button" className="button button-primary" disabled={!ready} onClick={merge}>
                  Unir y descargar
                </button>
              )}
              {addButton('Añadir PDF', 'button')}
            </div>
            {busy && (
              <p className="notice" role="status">
                {progress < items.length
                  ? `Uniendo el archivo ${progress + 1} de ${items.length}`
                  : 'Preparando la descarga'}
                <progress max={items.length + 1} value={progress} />
              </p>
            )}
            {!busy && blocked && <p className="notice">Quita los archivos con problemas para poder unir el resto.</p>}
            {!busy && items.length === 1 && !blocked && <p className="notice">Añade al menos otro PDF.</p>}
            {result && (
              <p className="notice notice-done" role="status">
                <span>PDF unido: {plural(pages, 'página', 'páginas')}, {formatBytes(result.size)}.</span>
                <button type="button" className="link" onClick={() => downloadBlob(result, OUTPUT_NAME)}>
                  Descargar otra vez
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
