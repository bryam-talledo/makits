import { ImageUp } from 'lucide-preact';
import { useEffect, useState, type MouseEvent } from 'preact/compat';
import { formatColor, formats, type Format, type Rgb } from '../../shared/color';
import { useCopy } from '../../shared/copy';
import { formatPercent } from '../../shared/format';
import type { Locale } from '../../shared/i18n';
import NotSaved from '../../shared/NotSaved';
import { oneOf, useSaved } from '../../shared/storage';
import { texts as sharedTexts } from '../../shared/texts';
import Button from '../../shared/ui/Button';
import DropZone from '../../shared/ui/DropZone';
import FilePicker from '../../shared/ui/FilePicker';
import { ErrorNotice } from '../../shared/ui/Notices';
import PointerText from '../../shared/ui/PointerText';
import RadioChoices from '../../shared/ui/RadioChoices';
import SoftButton from '../../shared/ui/SoftButton';
import { useSinglePhoto } from '../../shared/image/useSinglePhoto';
import { colorAt, openPhoto, prepareReader } from './open-photo';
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
  const [point, setPoint] = useState<Point | null>(null);
  const [{ format }, setChoices] = useSaved('photo-colors', DEFAULTS, (saved) => ({
    format: oneOf(formats, saved.format, DEFAULTS.format),
  }));
  const { copied, failed, copy, reset } = useCopy();
  const { photo, opening, error, dropping, dropProps, openFiles, choose, board, frame, picker } = useSinglePhoto({
    read: openPhoto,
    prepare: prepareReader,
    initialFile,
    messages: t,
    onOpen: () => setPoint(null),
  });
  useEffect(reset, [photo, point, format]);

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
        <Button aria-label={t.copyCode(code)} onClick={() => copy(code, id)}>
          {copied === id ? shared.copied : shared.copy}
        </Button>
      </li>
    );
  };

  return (
    <div className={`photo ${dropping ? 'is-dragging' : ''}`} ref={board} {...dropProps}>
      <FilePicker ref={picker} accept="image/*" onFiles={openFiles} />
      {!photo && (
        <DropZone locale={locale} mouse={t.drop} touch={t.choose} opening={opening && t.opening}>
          <Button primary disabled={opening} onClick={choose}>
            {t.chooseFile}
          </Button>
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
            <ul className="photo-list" key={photo.name}>
              {point && row('point', point.rgb, t.point)}
              {photo.colors.map(({ rgb, share: part }, index) => row(String(index), rgb, share(locale, part)))}
            </ul>

            {photo.colors.length > 0 && (
              <div className="action-bar">
                <div className="actions">
                  <Button
                    primary
                    onClick={() => copy(photo.colors.map(({ rgb }) => formatColor(rgb, format)).join('\n'), 'all')}
                  >
                    {copied === 'all' ? shared.copied : t.copyAll}
                  </Button>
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
