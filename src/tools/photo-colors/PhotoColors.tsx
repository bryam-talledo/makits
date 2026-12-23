import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { formatColor, formats, type Format, type Rgb } from '../../shared/color';
import { useCopy } from '../../shared/copy';
import { dragHasFiles } from '../../shared/files';
import { formatPercent } from '../../shared/format';
import type { Locale } from '../../shared/i18n';
import { useSaved } from '../../shared/storage';
import { texts as sharedTexts } from '../../shared/texts';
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

export default function PhotoColors({ locale }: { locale: Locale }) {
  const t = texts[locale];
  const shared = sharedTexts[locale];
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [point, setPoint] = useState<Point | null>(null);
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState('');
  const [dropping, setDropping] = useState(false);
  const [{ format }, setChoices] = useSaved('photo-colors', DEFAULTS, (saved) => ({
    format: formats.find((item) => item === saved.format) ?? DEFAULTS.format,
  }));
  const { copied, failed, copy, reset } = useCopy();
  const picker = useRef<HTMLInputElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  /** Si se elige otra foto mientras una se abre, gana la última. */
  const latest = useRef(0);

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

  const chooseButton = (label: string, className: string) => (
    <button type="button" className={className} disabled={opening} onClick={() => picker.current?.click()}>
      {label}
    </button>
  );

  return (
    <div
      className={`photo ${dropping ? 'is-dragging' : ''}`}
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
        accept="image/*"
        hidden
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          event.target.value = '';
          void open(files);
        }}
      />
      {!photo && (
        <div className="photo-empty">
          <p className="photo-empty-title" role="status">
            {opening ? (
              t.opening
            ) : (
              <>
                <span className="only-mouse">{t.drop}</span>
                <span className="only-touch">{t.choose}</span>
              </>
            )}
          </p>
          {chooseButton(t.chooseFile, 'button button-primary')}
          <p>{shared.privacy}</p>
        </div>
      )}
      {error && <p className="notice notice-error" role="alert">{error}</p>}

      {photo && (
        <div className="photo-open">
          <div className="photo-view">
            {/* Tocar un punto es un extra: los colores principales ya están en la lista, al alcance del teclado */}
            <div className="photo-frame" ref={frame} role="img" aria-label={t.photo(photo.name)} onClick={pick}>
              {point && <span className="photo-mark" style={{ left: `${point.x * 100}%`, top: `${point.y * 100}%` }} />}
            </div>
            <p className="help">
              <span className="only-mouse">{t.click}</span>
              <span className="only-touch">{t.tap}</span>
            </p>
            {chooseButton(t.changeFile, 'link')}
          </div>

          <div className="photo-colors">
            <fieldset>
              <legend>{t.format}</legend>
              <div className="choices">
                {formats.map((item) => (
                  <label key={item}>
                    <input
                      type="radio"
                      name="format"
                      autoComplete="off"
                      checked={format === item}
                      onChange={() => setChoices({ format: item })}
                    />
                    {item}
                  </label>
                ))}
              </div>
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
                {failed && <p className="notice notice-error" role="alert">{shared.copyFailed}</p>}
              </div>
            )}
            <p className="visually-hidden" role="status">{copied ? shared.copied : ''}</p>
          </div>
        </div>
      )}
    </div>
  );
}
