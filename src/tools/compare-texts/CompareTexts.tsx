import { ArrowLeftRight, ChevronDown, ChevronUp, FolderOpen, Trash2 } from 'lucide-preact';
import { useEffect, useMemo, useRef, useState } from 'preact/compat';
import { flushSync } from 'preact/compat';
import { downloadBlob, dragHasFiles, withoutExtension } from '../../shared/files';
import type { Locale } from '../../shared/i18n';
import { decodeText, MAX_FILE_BYTES } from '../../shared/read-text';
import { useSaved } from '../../shared/storage';
import Button from '../../shared/ui/Button';
import Checkbox from '../../shared/ui/Checkbox';
import FilePicker from '../../shared/ui/FilePicker';
import IconButton from '../../shared/ui/IconButton';
import { ErrorNotice } from '../../shared/ui/Notices';
import SoftButton from '../../shared/ui/SoftButton';
import SplitBox, { SplitSide } from '../../shared/ui/SplitBox';
import Differences from './Differences';
import Pane from './Pane';
import { compareTexts, toSegments, type SideName } from './processor';
import { texts } from './texts';
import { toUnifiedDiff } from './unified-diff';
import './compare-texts.css';

interface Source {
  text: string;
  /** Nombre del archivo del que salió, si se abrió uno. */
  file: string;
}

const SIDES: SideName[] = ['before', 'after'];
const EMPTY: Record<SideName, Source> = { before: { text: '', file: '' }, after: { text: '', file: '' } };
/** A partir de tantos caracteres se espera una pausa al escribir antes de comparar. */
const DEBOUNCE_FROM = 50_000;
interface Choices {
  /** Si debajo se ve la lista con solo las diferencias. */
  list: boolean;
}
const DEFAULTS: Choices = { list: true };
const restore = ({ list }: Partial<Choices>): Choices => ({ list: typeof list === 'boolean' ? list : DEFAULTS.list });
/** El mismo ancho con que compare-texts.css pone las cajas lado a lado. */
const WIDE_REM = 42;

/** Los dos campos se resaltan mientras se escribe. Debajo, si se quiere, salen solo las diferencias. */
export default function CompareTexts({ locale }: { locale: Locale }) {
  const t = texts[locale];
  const [sources, setSources] = useState(EMPTY);
  const [settled, setSettled] = useState(EMPTY);
  const [current, setCurrent] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [dropping, setDropping] = useState<SideName | null>(null);
  const [narrow, setNarrow] = useState(false);
  const [{ list }, setChoices] = useSaved('compare-texts', DEFAULTS, restore);
  const root = useRef<HTMLDivElement>(null);
  const fields = { before: useRef<HTMLTextAreaElement>(null), after: useRef<HTMLTextAreaElement>(null) };
  const boxes = { before: useRef<HTMLDivElement>(null), after: useRef<HTMLDivElement>(null) };
  /** Adónde se movió cada caja desde aquí, para no responder a ese movimiento. */
  const moved = useRef<Partial<Record<SideName, number>>>({});
  const picker = useRef<HTMLInputElement>(null);
  const picking = useRef<SideName>('before');

  // Lo escrito antes de que Preact se active ya está en los campos: se recupera aquí.
  useEffect(() => {
    const [before, after] = [fields.before.current?.value, fields.after.current?.value];
    if (before || after) setSources({ before: { text: before ?? '', file: '' }, after: { text: after ?? '', file: '' } });
    const observer = new ResizeObserver(([entry]) =>
      setNarrow(entry!.contentRect.width < WIDE_REM * parseFloat(getComputedStyle(document.documentElement).fontSize)),
    );
    observer.observe(root.current!);
    return () => observer.disconnect();
  }, []);

  const large = sources.before.text.length + sources.after.text.length > DEBOUNCE_FROM;
  useEffect(() => {
    const timer = setTimeout(() => setSettled(sources), large ? 250 : 0);
    return () => clearTimeout(timer);
  }, [sources, large]);

  const { before, after } = large ? settled : sources;
  const result = useMemo(
    () => (before.text && after.text ? compareTexts(before.text, after.text) : null),
    [before.text, after.text],
  );
  const segments = useMemo(() => result && toSegments(result.rows), [result]);
  const differences = result?.differences ?? 0;
  const changes = {
    before: !!result?.removed && <ChangeCount short={`−${t.lines(result.removed)}`} full={t.removed(result.removed)} />,
    after: !!result?.added && <ChangeCount short={`+${t.lines(result.added)}`} full={t.added(result.added)} />,
  };

  function put(changes: Partial<Record<SideName, Source>>) {
    setSources({ ...sources, ...changes });
    setError('');
    setCurrent(null);
  }

  function scrollBox(side: SideName, top: number) {
    const box = boxes[side].current!;
    const start = box.scrollTop;
    box.scrollTop = top;
    if (box.scrollTop !== start) moved.current[side] = box.scrollTop;
  }

  /** Las dos cajas avanzan juntas: el mismo tramo queda a la misma altura, aunque a un texto le falten líneas. */
  function follow(side: SideName) {
    const box = boxes[side].current!;
    const expected = moved.current[side];
    delete moved.current[side];
    if (!segments || (expected !== undefined && Math.abs(expected - box.scrollTop) < 2)) return;
    const other = side === 'before' ? 'after' : 'before';
    const [from, to] = [partsOf(box), partsOf(boxes[other].current!)];
    let low = 0;
    let high = from.length - 1;
    while (low < high) {
      const middle = (low + high + 1) >> 1;
      if (from[middle]!.offsetTop <= box.scrollTop) low = middle;
      else high = middle - 1;
    }
    const [here, there] = [from[low], to[low]];
    if (!here || !there) return;
    const advance = here.offsetHeight ? Math.min(1, (box.scrollTop - here.offsetTop) / here.offsetHeight) : 0;
    scrollBox(other, there.offsetTop + advance * there.offsetHeight);
  }

  function goTo(index: number) {
    flushSync(() => setCurrent(index));
    for (const side of SIDES) {
      const box = boxes[side].current!;
      const part = box.querySelector<HTMLElement>(`[data-difference="${index}"]`);
      if (part) scrollBox(side, part.offsetTop - Math.max(0, box.clientHeight - part.offsetHeight) / 2);
    }
    // Con las cajas lado a lado, bajar hasta la lista las sacaría de la vista.
    if (narrow) root.current!.querySelector(`.compare-list [data-difference="${index}"]`)?.scrollIntoView({ block: 'center' });
  }

  /** Un archivo va al lado elegido; dos llenan ambos, en el orden en que llegan. */
  async function openFiles(files: File[], side: SideName) {
    if (!files.length) return;
    if (files.length > 2) return setError(t.tooMany);
    const targets = files.length === 2 ? SIDES : [side];
    const changes: Partial<Record<SideName, Source>> = {};
    for (const [index, file] of files.entries()) {
      if (file.size > MAX_FILE_BYTES) return setError(t.tooBig(file.name));
      let text: string | null;
      try {
        text = decodeText(new Uint8Array(await file.arrayBuffer()));
      } catch {
        return setError(t.unreadable(file.name));
      }
      if (text === null) return setError(t.notText(file.name));
      if (!text) return setError(t.emptyFile(file.name));
      changes[targets[index]!] = { text, file: file.name };
    }
    put(changes);
  }

  function downloadDiff() {
    // Con un solo archivo abierto, el otro texto es otra versión suya.
    const names = { before: before.file || after.file || t.textFile, after: after.file || before.file || t.textFile };
    const opened = before.file || after.file;
    const blob = new Blob([toUnifiedDiff(result!, names)], { type: 'text/x-diff;charset=utf-8' });
    downloadBlob(blob, `${opened ? `${withoutExtension(opened)}-` : ''}${t.diffFile}.diff`);
  }

  const download = differences > 0 && (
    <Button className="compare-download" onClick={downloadDiff}>{t.download}</Button>
  );

  const openButton = (side: SideName) => (
    <div className="icon-buttons">
      <IconButton
        icon={FolderOpen}
        label={`${t.open}: ${t[side]}`}
        title={t.open}
        onClick={() => {
          picking.current = side;
          picker.current?.click();
        }}
      />
    </div>
  );

  return (
    <div
      className="compare"
      ref={root}
      onDragOver={(event) => {
        if (!dragHasFiles(event)) return;
        event.preventDefault();
        setDropping(sideAt(event.target));
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDropping(null);
      }}
      onDrop={(event) => {
        if (!dragHasFiles(event)) return;
        event.preventDefault();
        setDropping(null);
        void openFiles(Array.from(event.dataTransfer!.files), sideAt(event.target) ?? 'before');
      }}
    >
      <FilePicker ref={picker} multiple onFiles={(files) => void openFiles(files, picking.current)} />

      <SplitBox
        middle={
          <button
            type="button"
            className="compare-swap"
            aria-label={t.swapTexts}
            title={t.swapTexts}
            disabled={!sources.before.text && !sources.after.text}
            onClick={() => put({ before: sources.after, after: sources.before })}
          >
            <ArrowLeftRight aria-hidden="true" strokeWidth={2.75} />
          </button>
        }
      >
        {SIDES.map((side) => (
          <SplitSide
            key={side}
            data-side={side}
            className={dropping === side ? 'is-dropping' : ''}
            label={<label htmlFor={`compare-${side}`}>{t[side]}</label>}
            note={sources[side].file}
            badge={changes[side]}
            tools={openButton(side)}
            // Así Tab pasa directo de un texto al otro
            toolsLast={side === 'after'}
          >
            <Pane
              id={`compare-${side}`}
              side={side}
              text={sources[side].text}
              segments={segments}
              current={current}
              placeholder={t.placeholder}
              box={boxes[side]}
              field={fields[side]}
              onChange={(text) => put({ [side]: { text, file: text && sources[side].file } })}
              onScroll={() => follow(side)}
            />
          </SplitSide>
        ))}
      </SplitBox>
      <ErrorNotice>{error}</ErrorNotice>

      <div className="compare-bar">
        <div aria-live="polite">
          {result ? <h2>{differences ? t.differences(differences) : t.equal}</h2> : <p>{t.empty}</p>}
        </div>
        {differences > 0 && (
          <div className="compare-steps icon-buttons">
            <IconButton icon={ChevronUp} label={t.previous} onClick={() => goTo(((current ?? 0) - 1 + differences) % differences)} />
            <IconButton icon={ChevronDown} label={t.next} onClick={() => goTo(current === null ? 0 : (current + 1) % differences)} />
            <span role="status">{current !== null && t.position(current + 1, differences)}</span>
          </div>
        )}
        {!narrow && download}
      </div>
      {/* En el celular no cabe en la barra, que acompaña mientras se recorre la lista */}
      {narrow && download}
      {differences > 0 && (
        <>
          <Checkbox checked={list} onChange={(list) => setChoices({ list })}>{t.onlyDifferences}</Checkbox>
          {list && <Differences locale={locale} result={result!} current={current} />}
        </>
      )}
      <div className="compare-end">
        <p className="help">{t.files}</p>
        {(sources.before.text || sources.after.text) && (
          <SoftButton
            icon={Trash2}
            onClick={() => {
              put(EMPTY);
              fields.before.current?.focus();
            }}
          >
            {t.clear}
          </SoftButton>
        )}
      </div>
    </div>
  );
}

/** Cuántas líneas cambian en un texto: corto a la vista, completo para un lector de pantalla. */
const ChangeCount = ({ short, full }: { short: string; full: string }) => (
  <strong title={full}>
    <span aria-hidden="true">{short}</span>
    <span className="visually-hidden">{full}</span>
  </strong>
);

/** Los tramos de una caja: los mismos, y en el mismo orden, en las dos. */
const partsOf = (box: HTMLElement) => box.querySelector('.mirror-text')!.children as HTMLCollectionOf<HTMLElement>;

const sideAt = (target: EventTarget | null) =>
  ((target as Element).closest<HTMLElement>('[data-side]')?.dataset.side as SideName | undefined) ?? null;
