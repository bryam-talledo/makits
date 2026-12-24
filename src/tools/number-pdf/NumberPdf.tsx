import { useEffect, useState } from 'preact/compat';
import type { Locale } from '../../shared/i18n';
import { rotateFile } from '../../shared/pdf/client';
import JobBar from '../../shared/pdf/JobBar';
import OnePdf, { type OpenedPdf } from '../../shared/pdf/OnePdf';
import IconButton from '../../shared/ui/IconButton';
import { Left, Right } from '../../shared/ui/icons';
import RadioChoices from '../../shared/ui/RadioChoices';
import TextField from '../../shared/ui/TextField';
import './number-pdf.css';

export default function NumberPdf({ locale, initialFile }: { locale: Locale; initialFile?: File }) {
  return <OnePdf locale={locale} initialFile={initialFile} inPlace>{(pdf) => <Numbers pdf={pdf} locale={locale} />}</OnePdf>;
}

const spots = ['top-left', 'top-center', 'top-right', 'bottom-left', 'bottom-center', 'bottom-right'] as const;
const names = ['Arriba a la izquierda', 'Arriba al centro', 'Arriba a la derecha', 'Abajo a la izquierda', 'Abajo al centro', 'Abajo a la derecha'];
const styles = ['plain', 'total', 'words'] as const;
const sizes = { small: 9, normal: 11, large: 14 };

function Numbers({ pdf, locale }: { pdf: OpenedPdf; locale: Locale }) {
  const [spot, setSpot] = useState<(typeof spots)[number]>('bottom-center');
  const [style, setStyle] = useState<(typeof styles)[number]>('plain');
  const [size, setSize] = useState<keyof typeof sizes>('normal');
  const [from, setFrom] = useState('1');
  const [first, setFirst] = useState('1');
  const [page, setPage] = useState(0);
  const [url, setUrl] = useState('');
  useEffect(() => { void pdf.preview?.draw(page, 1400).then(setUrl); }, [pdf.preview, page]);
  const last = pdf.pages - Number(from) + Number(first);
  const write = (n: number, s = style) => (s === 'plain' ? `${n}` : s === 'total' ? `${n} / ${last}` : `Página ${n} de ${last}`);
  const number = page + 1 - Number(from) + Number(first);
  const numbered = page + 1 >= Number(from);
  return (
    <div className="number">
      <div className="number-view">
        <div className="number-pages">
          <div className="icon-buttons">
            <IconButton icon={Left} label="Página anterior" disabled={!page} onClick={() => setPage(page - 1)} />
            <IconButton icon={Right} label="Página siguiente" disabled={page + 1 === pdf.pages} onClick={() => setPage(page + 1)} />
          </div>
          <p role="status">Página {page + 1} / {pdf.pages}</p>
        </div>
        <fieldset className="number-sheet">
          <legend className="visually-hidden">Dónde va el número</legend>
          {url && <img src={url} alt="" />}
          {spots.map((item, i) => (
            <label key={item} className={`number-spot is-${item}`}>
              <input type="radio" name="spot" aria-label={names[i]} checked={item === spot} onChange={() => setSpot(item)} />
              {item === spot && numbered ? <span className="number-text" style={{ fontSize: `${(sizes[size] / 595) * 100}cqw` }}>{write(number)}</span> : <span className="number-dot" />}
            </label>
          ))}
        </fieldset>
        <p className="help">{numbered ? 'Toca un punto de la hoja para mover el número.' : 'Esta página se queda sin número.'}</p>
      </div>
      <div className="number-options">
        <fieldset>
          <legend>Cómo se escribe</legend>
          <RadioChoices name="style" options={styles} value={style} label={(item) => write(Number(first), item)} onChange={setStyle} />
        </fieldset>
        <fieldset>
          <legend>Tamaño</legend>
          <RadioChoices name="size" options={Object.keys(sizes) as (keyof typeof sizes)[]} value={size} label={(item) => ({ small: 'Pequeño', normal: 'Normal', large: 'Grande' })[item]} onChange={setSize} />
        </fieldset>
        <div className="number-from">
          <div><TextField id="from" type="number" min={1} max={pdf.pages} label="Desde la página" value={from} onChange={setFrom} /></div>
          <div><TextField id="first" type="number" min={0} label="Primer número" value={first} onChange={setFirst} /></div>
        </div>
        <p className="help">{Number(from) > 1 ? `Las páginas anteriores a la ${from} quedan sin número.` : 'Para saltarte la portada, empieza en la página 2.'}</p>
      </div>
      <JobBar locale={locale} request="" work={(signal) => rotateFile(pdf.file, [], signal)} fileName="x.pdf" label="Descargar PDF" done="PDF listo" />
    </div>
  );
}
