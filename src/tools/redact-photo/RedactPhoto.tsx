import { ImageUp, SquarePlus, Trash2, X } from 'lucide-preact';
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'preact/compat';
import { downloadBlob, withoutExtension } from '../../shared/files';
import type { Locale } from '../../shared/i18n';
import NotSaved from '../../shared/NotSaved';
import ResultActions from '../../shared/ResultActions';
import Button from '../../shared/ui/Button';
import DropZone from '../../shared/ui/DropZone';
import FilePicker from '../../shared/ui/FilePicker';
import { ErrorNotice } from '../../shared/ui/Notices';
import PointerText from '../../shared/ui/PointerText';
import RadioChoices from '../../shared/ui/RadioChoices';
import SoftButton from '../../shared/ui/SoftButton';
import { useFileDrop } from '../../shared/useFileDrop';
import { usePaste } from '../../shared/usePaste';
import { between, longestSide, moveTo, outputOf, resizeTo, START, type Box } from './processor';
import { openPhoto, prepareOpener, redact, type Photo } from './redact';
import { texts } from './texts';
import './redact-photo.css';

const INKS = { black: '#000000', white: '#ffffff' };
type Ink = keyof typeof INKS;

/** En píxeles de pantalla: menos que esto es un toque, no un recuadro. */
const TAP = 8;
const STEP = 0.01;
const ARROWS: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

interface Mark extends Box {
  id: number;
}

/** Lo que se está haciendo con el dedo o el ratón. */
type Gesture =
  | { kind: 'draw'; x: number; y: number }
  | { kind: 'move' | 'resize'; x: number; y: number; from: Mark };

export default function RedactPhoto({ locale, initialFile }: { locale: Locale; initialFile?: File }) {
  const t = texts[locale];
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [marks, setMarks] = useState<Mark[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [draft, setDraft] = useState<Box | null>(null);
  const [ink, setInk] = useState<Ink>('black');
  const [opening, setOpening] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const gesture = useRef<Gesture | null>(null);
  const nextId = useRef(1);
  /** Si se elige otra foto mientras una se abre, gana la última. */
  const latest = useRef(0);
  const board = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const { dropping, dropProps } = useFileDrop((files) => void open(files));
  usePaste(() => board.current!.isConnected, (files) => void open(files));

  useEffect(() => {
    prepareOpener();
    if (initialFile) void open([initialFile]);
  }, []);

  // El lienzo ya está dibujado: se pone en la página tal cual, sin copiarlo.
  useEffect(() => {
    if (photo) frame.current?.prepend(photo.canvas);
    return () => photo?.canvas.remove();
  }, [photo]);

  async function open(files: File[]) {
    const file = files[0];
    if (!file) return;
    if (files.length > 1) return setError(t.onlyOne);
    // Algunos sistemas no dicen de qué tipo es un archivo: se intenta abrir igual.
    if (file.type && !file.type.startsWith('image/')) return setError(t.onlyImages);
    const turn = ++latest.current;
    setError('');
    setOpening(true);
    try {
      const next = await openPhoto(file);
      if (turn !== latest.current) return;
      setPhoto(next);
      setMarks([]);
      setSelected(null);
    } catch {
      if (turn === latest.current) setError(t.unreadable);
    } finally {
      if (turn === latest.current) setOpening(false);
    }
  }

  function add(box: Box) {
    const id = nextId.current++;
    setMarks((current) => [...current, { ...box, id }]);
    setSelected(id);
  }

  const replace = (next: Mark) => setMarks((current) => current.map((mark) => (mark.id === next.id ? next : mark)));

  function remove(id: number) {
    setMarks((current) => current.filter((mark) => mark.id !== id));
    setSelected(null);
    frame.current?.focus();
  }

  /** Dónde está el puntero, de 0 a 1 sobre la foto. */
  function point(event: PointerEvent) {
    const box = frame.current!.getBoundingClientRect();
    return { x: (event.clientX - box.left) / box.width, y: (event.clientY - box.top) / box.height, box };
  }

  function press(event: PointerEvent, mark?: Mark, kind: 'move' | 'resize' = 'move') {
    if (event.button !== 0 || !event.isPrimary) return;
    event.stopPropagation();
    const { x, y } = point(event);
    gesture.current = mark ? { kind, x, y, from: mark } : { kind: 'draw', x, y };
    setSelected(mark?.id ?? null);
    frame.current!.setPointerCapture(event.pointerId);
  }

  function drag(event: PointerEvent) {
    const current = gesture.current;
    if (!current || !event.isPrimary) return;
    const { x, y } = point(event);
    if (current.kind === 'draw') return setDraft(between(current.x, current.y, x, y));
    const { from } = current;
    replace(
      current.kind === 'move'
        ? { ...moveTo(from, from.left + x - current.x, from.top + y - current.y), id: from.id }
        : { ...resizeTo(from, from.width + x - current.x, from.height + y - current.y), id: from.id },
    );
  }

  function release(event: PointerEvent) {
    const current = gesture.current;
    gesture.current = null;
    setDraft(null);
    if (current?.kind !== 'draw') return;
    const { x, y, box } = point(event);
    const next = between(current.x, current.y, x, y);
    if (next.width * box.width >= TAP && next.height * box.height >= TAP) add(next);
  }

  /** El navegador se queda el gesto, por ejemplo al ampliar con dos dedos: lo que se dibujaba se descarta. */
  function cancel() {
    gesture.current = null;
    setDraft(null);
  }

  function keys(event: KeyboardEvent, mark: Mark) {
    if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault();
      return remove(mark.id);
    }
    const arrow = ARROWS[event.key];
    if (!arrow) return;
    event.preventDefault();
    const [across, down] = [arrow[0] * STEP, arrow[1] * STEP];
    replace(
      event.shiftKey
        ? { ...resizeTo(mark, mark.width + across, mark.height + down), id: mark.id }
        : { ...moveTo(mark, mark.left + across, mark.top + down), id: mark.id },
    );
  }

  const fileName = photo ? `${withoutExtension(photo.file.name)}-${t.suffix}.${outputOf(photo.file.type).extension}` : '';

  async function create(): Promise<File | null> {
    setError('');
    setSaving(true);
    try {
      const blob = await redact(photo!, marks, INKS[ink]);
      return new File([blob], fileName, { type: blob.type });
    } catch {
      setError(t.failed);
      return null;
    } finally {
      setSaving(false);
    }
  }

  async function download() {
    const file = await create();
    if (file) downloadBlob(file, file.name);
  }

  const place = ({ left, top, width, height }: Box) => ({
    left: `${left * 100}%`,
    top: `${top * 100}%`,
    width: `${width * 100}%`,
    height: `${height * 100}%`,
    background: INKS[ink],
  });
  const choose = () => picker.current?.click();
  const disabled = saving || opening || !marks.length;

  return (
    <div className={`redact ${dropping ? 'is-dragging' : ''}`} ref={board} {...dropProps}>
      <FilePicker ref={picker} accept="image/*,.heic,.heif" onFiles={(files) => void open(files)} />
      {!photo && (
        <DropZone locale={locale} mouse={t.drop} touch={t.choose} opening={opening && t.opening}>
          <Button primary disabled={opening} onClick={choose}>{t.chooseFile}</Button>
        </DropZone>
      )}
      <ErrorNotice>{error}</ErrorNotice>

      {photo && (
        <>
          <NotSaved locale={locale} />
          <p className="help">
            <PointerText mouse={t.draw} touch={t.drawTouch} />
          </p>
          <div
            className="redact-frame"
            ref={frame}
            role="group"
            aria-label={t.photo(photo.file.name)}
            tabIndex={-1}
            onPointerDown={(event) => press(event)}
            onPointerMove={drag}
            onPointerUp={release}
            onPointerCancel={cancel}
          >
            {marks.map((mark, index) => (
              <div
                key={mark.id}
                className={`redact-box ${mark.id === selected ? 'is-selected' : ''}`}
                role="button"
                tabIndex={0}
                aria-label={t.box(index + 1)}
                aria-pressed={mark.id === selected}
                style={place(mark)}
                onFocus={() => setSelected(mark.id)}
                onPointerDown={(event) => press(event, mark)}
                onKeyDown={(event) => keys(event, mark)}
              >
                {mark.id === selected && <span className="redact-handle" aria-hidden="true" onPointerDown={(event) => press(event, mark, 'resize')} />}
              </div>
            ))}
            {draft && <div className="redact-box" style={place(draft)} />}
          </div>
          <p className="visually-hidden" role="status">{t.count(marks.length)}</p>

          <div className="redact-buttons">
            <SoftButton icon={SquarePlus} onClick={() => add(START)}>{t.add}</SoftButton>
            <SoftButton icon={X} disabled={selected === null} onClick={() => remove(selected!)}>{t.remove}</SoftButton>
            <SoftButton icon={Trash2} disabled={!marks.length} onClick={() => { setMarks([]); setSelected(null); }}>{t.removeAll}</SoftButton>
            <SoftButton icon={ImageUp} disabled={opening} onClick={choose}>{t.changeFile}</SoftButton>
          </div>

          <fieldset className="redact-ink">
            <legend>{t.color}</legend>
            <RadioChoices name="ink" options={Object.keys(INKS) as Ink[]} value={ink} label={(item) => t.colors[item]} onChange={setInk} />
          </fieldset>

          <div className="action-bar">
            <div className="actions">
              <Button primary disabled={disabled} onClick={() => void download()}>{t.download}</Button>
            </div>
            <ResultActions locale={locale} disabled={disabled} getFiles={async () => { const file = await create(); return file && [file]; }} />
          </div>
          {/* Fuera de la barra: fija abajo en el móvil, taparía la foto que se está marcando */}
          <p className="help">{t.help}</p>
          {longestSide(photo.width, photo.height) < Math.max(photo.width, photo.height) && <p className="help">{t.reduced}</p>}
        </>
      )}
    </div>
  );
}
