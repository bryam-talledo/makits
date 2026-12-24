import { ImageUp } from 'lucide-react';
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { formatColor, formats, type Format, type Rgb } from '../../shared/color';
import { useCopy } from '../../shared/copy';
import DropZone from '../../shared/DropZone';
import FilePicker from '../../shared/FilePicker';
import { formatPercent } from '../../shared/format';
import type { Locale } from '../../shared/i18n';
import { ErrorNotice } from '../../shared/Notices';
import NotSaved from '../../shared/NotSaved';
import PointerText from '../../shared/PointerText';
import RadioChoices from '../../shared/RadioChoices';
import SoftButton from '../../shared/SoftButton';
import { useSaved } from '../../shared/storage';
import { texts as sharedTexts } from '../../shared/texts';
import { useFileDrop } from '../../shared/useFileDrop';
import { usePaste } from '../../shared/usePaste';
import { colorAt, openPhoto, type Photo } from './open-photo';
import { texts } from './texts';
import './photo-colors.css';

interface Point {
  /** De 0 a 1, para que la marca siga en su sitio si la foto cambia de tamaño. */
  x: number;
  y: number;
  rgb: Rgb;
}

const DEFAULTS: { format: Format } = { format: 'HEX' };

/** Los porcentajes muy pequeños no se redondean a cero. */
const share = (locale: Locale, value: number) => (value < 0.01 ? `< ${formatPercent(locale, 0.01)}` : formatPercent(locale, value));

export default function PhotoColors({ locale, initialFile }: { locale: Locale; initialFile?: File }) {
  const t = texts[locale];
  const shared = sharedTexts[locale];
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [point, setPoint] = useState<Point | null>(null);
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState('');
  const [{ format }, setChoices] = useSaved('photo-colors', DEFAULTS, (saved) => ({
    format: formats.find((item) => item === saved.format) ?? DEFAULTS.format,
  }));
  const { copied, failed, copy, reset } = useCopy();
  const { dropping, dropProps } = useFileDrop((files) => void open(files));
  const board = useRef<HTMLDivElement>(null);
  usePaste(() => board.current!.isConnected, (files) => void open(files));
  const picker = useRef<HTMLInputElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  /** Si se elige otra foto mientras una se abre, gana la última. */
  const latest = useRef(0);

  useEffect(() => {
    if (initialFile) void open([initialFile]);
  }, []);

  // El lienzo ya está dibujado: se pone en la página tal cual, sin copiarlo.
  useEffect(() => {
    if (photo) frame.current?.prepend(photo.canvas);
    return () => photo?.canvas.remove();
  }, [photo]);

  useEffect(reset, [photo, point, format]);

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
      setPoint(null);
    } catch {
      if (turn === latest.current) setError(t.unreadable);
    } finally {
      if (turn === latest.current) setOpening(false);
    }
  }

  function pick(event: MouseEvent<HTMLElement>) {
    const box = photo!.canvas.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    const rgb = colorAt(photo!, x, y);
    if (rgb) setPoint({ x, y, rgb });
  }

  const row = (id: string, rgb: Rgb, note: string) => {
    const code = formatColor(rgb, format);
    return (
      <li key={id}>
        <span className="photo-swatch" style={{ background: formatColor(rgb, 'HEX') }} aria-hidden="true" />
        <span className="photo-code">
          <strong>{code}</strong>
          <span>{note}</span>
        </span>
        <button type="button" className="button" aria-label={t.copyCode(code)} onClick={() => copy(code, id)}>
          {copied === id ? shared.copied : shared.copy}
        </button>
      </li>
    );
  };

  const choose = () => picker.current?.click();

  return (
    <div className={`photo ${dropping ? 'is-dragging' : ''}`} ref={board} {...dropProps}>
      <FilePicker ref={picker} accept="image/*" onFiles={(files) => void open(files)} />
      {!photo && (
        <DropZone locale={locale} mouse={t.drop} touch={t.choose} opening={opening && t.opening}>
          <button type="button" className="button button-primary" disabled={opening} onClick={choose}>
            {t.chooseFile}
          </button>
        </DropZone>
      )}
      <ErrorNotice>{error}</ErrorNotice>

      {photo && (
        <div className="photo-open">
          <NotSaved locale={locale} />
          <div className="photo-view">
            {/* Tocar un punto es un extra: los colores principales ya están en la lista, al alcance del teclado */}
            <div className="photo-frame" ref={frame} role="img" aria-label={t.photo(photo.name)} onClick={pick}>
              {point && <span className="photo-mark" style={{ left: `${point.x * 100}%`, top: `${point.y * 100}%` }} />}
            </div>
            <p className="help">
              <PointerText mouse={t.click} touch={t.tap} />
            </p>
            <SoftButton icon={ImageUp} disabled={opening} onClick={choose}>
              {t.changeFile}
            </SoftButton>
          </div>

          <div className="photo-colors">
            <fieldset>
              <legend>{t.format}</legend>
              <RadioChoices name="format" options={formats} value={format} label={(item) => item} onChange={(item) => setChoices({ format: item })} />
            </fieldset>

            <h2>{t.colors}</h2>
            {photo.colors.length === 0 && <p className="notice">{t.none}</p>}
            <ul className="photo-list">
              {point && row('point', point.rgb, t.point)}
              {photo.colors.map(({ rgb, share: part }, index) => row(String(index), rgb, share(locale, part)))}
            </ul>

            {photo.colors.length > 0 && (
              <div className="action-bar">
                <div className="actions">
                  <button
                    type="button"
                    className="button button-primary"
                    onClick={() => copy(photo.colors.map(({ rgb }) => formatColor(rgb, format)).join('\n'), 'all')}
                  >
                    {copied === 'all' ? shared.copied : t.copyAll}
                  </button>
                </div>
                <ErrorNotice>{failed && shared.copyFailed}</ErrorNotice>
              </div>
            )}
            <p className="visually-hidden" role="status">{copied ? shared.copied : ''}</p>
          </div>
        </div>
      )}
    </div>
  );
}
