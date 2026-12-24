import { useMemo, useRef, useState } from 'react';
import { downloadBlob } from '../../shared/files';
import type { Locale } from '../../shared/i18n';
import { encode } from '../../shared/image/canvas';
import RadioChoices from '../../shared/RadioChoices';
import { useSaved } from '../../shared/storage';
import ResultActions from '../../shared/ResultActions';
import { toFiles } from '../../shared/result-files';
import { buildCity } from './city';
import CityView from './CityView';
import { encodeQr, type Matrix } from './encoder';
import { contents, isDense, MARGIN, pathOf, SAMPLE, toSvg, wifiText, type Content } from './processor';
import { openScene, SIDE, type View } from './scene';
import { texts } from './texts';
import './qr-code.css';

const looks = ['city', 'flat'] as const;
type Look = (typeof looks)[number];

interface Options {
  look: Look;
}

const DEFAULTS: Options = { look: 'city' };
const restore = ({ look }: Partial<Options>): Options => ({ look: looks.find((item) => item === look) ?? DEFAULTS.look });

/** Lado aproximado de las imágenes que se descargan, en píxeles. */
const DOWNLOAD = 1200;

async function flatImage(matrix: Matrix): Promise<Blob> {
  const size = matrix.length + MARGIN * 2;
  // Un número entero de píxeles por cuadrito: si no, los bordes salen borrosos.
  const scale = Math.max(4, Math.round(DOWNLOAD / size));
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size * scale;
  const context = canvas.getContext('2d')!;
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = '#000000';
  matrix.forEach((row, y) => row.forEach((dark, x) => dark && context.fillRect((x + MARGIN) * scale, (y + MARGIN) * scale, scale, scale)));
  return encode(canvas, 'image/png');
}

async function cityImage(matrix: Matrix, view: View): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = DOWNLOAD;
  const scene = openScene(canvas);
  scene?.show(buildCity(matrix));
  scene?.draw(view);
  const image = encode(canvas, 'image/png');
  return image.finally(() => scene?.close());
}

export default function QrCode({ locale }: { locale: Locale }) {
  const t = texts[locale];
  const [content, setContent] = useState<Content>('text');
  const [text, setText] = useState('');
  const [wifi, setWifi] = useState({ name: '', password: '' });
  const [{ look: chosen }, setOptions] = useSaved<Options>('qr-code', DEFAULTS, restore);
  const [fromTop, setFromTop] = useState(false);
  const [no3d, setNo3d] = useState(false);
  const view = useRef<View>(SIDE);

  const value = content === 'wifi' ? wifiText(wifi) : text.trim();
  // Sin nada escrito se ve un ejemplo, que no se puede descargar.
  const matrix = useMemo(() => encodeQr(value || SAMPLE), [value]);
  const look = no3d ? 'flat' : chosen;

  const fileName = `${t.fileName}.png`;
  const image = () => (look === 'flat' ? flatImage(matrix!) : cityImage(matrix!, view.current));

  return (
    <div className="qr">
      <div className="qr-options">
        <fieldset>
          <legend className="visually-hidden">{t.content}</legend>
          <RadioChoices name="content" options={contents} value={content} label={(item) => t.contents[item]} onChange={setContent} />
        </fieldset>
        {content === 'text' ? (
          <div>
            <label className="label" htmlFor="qr-text">{t.text}</label>
            <textarea id="qr-text" rows={1} autoComplete="off" spellCheck={false} placeholder={SAMPLE} value={text} onChange={(event) => setText(event.target.value)} />
          </div>
        ) : (
          <>
            <div>
              <label className="label" htmlFor="qr-wifi">{t.network}</label>
              <input id="qr-wifi" className="field" type="text" autoComplete="off" autoCapitalize="none" spellCheck={false} value={wifi.name} onChange={(event) => setWifi({ ...wifi, name: event.target.value })} />
            </div>
            <div>
              <label className="label" htmlFor="qr-password">{t.password}</label>
              <input id="qr-password" className="field" type="text" autoComplete="off" autoCapitalize="none" spellCheck={false} aria-describedby="qr-password-help" value={wifi.password} onChange={(event) => setWifi({ ...wifi, password: event.target.value })} />
              <p className="help" id="qr-password-help">{t.passwordHelp}</p>
            </div>
          </>
        )}
      </div>

      <div className="qr-result">
        {!value && (
          <p className="qr-sample">
            <strong>{t.sample}</strong> {t.sampleHelp[content]}
          </p>
        )}
        <div className={`qr-stage${matrix ? ` is-${look}` : ''}`}>
          {!matrix ? (
            <p>{t.tooLong}</p>
          ) : look === 'flat' ? (
            <svg role="img" aria-label={value ? t.flatLabel : t.sampleLabel} viewBox={`${-MARGIN} ${-MARGIN} ${matrix.length + MARGIN * 2} ${matrix.length + MARGIN * 2}`} shapeRendering="crispEdges">
              <path d={pathOf(matrix)} />
            </svg>
          ) : (
            <CityView matrix={matrix} fromTop={fromTop} label={!fromTop ? t.sideLabel : value ? t.topLabel : t.sampleLabel} onView={(next) => (view.current = next)} onFail={() => setNo3d(true)} />
          )}
        </div>
        <div className="qr-look">
          <fieldset>
            <legend className="visually-hidden">{t.look}</legend>
            <RadioChoices name="look" options={no3d ? ['flat'] : looks} value={look} label={(item) => t.looks[item]} onChange={(item) => setOptions({ look: item })} />
          </fieldset>
          {matrix && look === 'city' && (
            <button type="button" className="button" onClick={() => setFromTop(!fromTop)}>{fromTop ? t.toSide : t.toTop}</button>
          )}
        </div>
        {no3d && <p className="help">{t.no3d}</p>}
        {value && matrix && look === 'city' && <p className="help">{fromTop ? t.topHelp : t.sideHelp}</p>}
        {matrix && isDense(matrix) && <p className="help">{t.dense}</p>}
      </div>

      <div className="action-bar">
        <div className="actions">
          <button type="button" className="button button-primary" disabled={!value || !matrix} onClick={async () => downloadBlob(await image(), fileName)}>{t.png}</button>
          {look === 'flat' && (
            <button type="button" className="button" disabled={!value || !matrix} onClick={() => downloadBlob(new Blob([toSvg(matrix!)], { type: 'image/svg+xml' }), `${t.fileName}.svg`)}>
              {t.svg}
            </button>
          )}
        </div>
        <ResultActions locale={locale} getFiles={async () => toFiles(await image(), fileName)} hidden={!value || !matrix} continues={false} />
      </div>
    </div>
  );
}
