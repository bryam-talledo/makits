import { RotateCw } from 'lucide-react';
import { useState } from 'react';
import type { Locale } from '../../shared/i18n';
import { rotateFile } from '../../shared/pdf/client';
import JobBar from '../../shared/pdf/JobBar';
import OnePdf, { type OpenedPdf } from '../../shared/pdf/OnePdf';
import PageThumb from '../../shared/pdf/PageThumb';
import { texts as pdfTexts } from '../../shared/pdf/texts';
import { texts } from './texts';
import './rotate-pdf.css';

export default function RotatePdf({ locale, initialFile }: { locale: Locale; initialFile?: File }) {
  return (
    <OnePdf locale={locale} initialFile={initialFile} inPlace>
      {(pdf) => <Rotate pdf={pdf} locale={locale} />}
    </OnePdf>
  );
}

function Rotate({ pdf, locale }: { pdf: OpenedPdf; locale: Locale }) {
  const t = texts[locale];
  const { page: pageLabel } = pdfTexts[locale];
  /** Grados de cada página. Sigue sumando después de 360: así la miniatura siempre gira hacia el mismo lado. */
  const [turns, setTurns] = useState<number[]>(() => Array(pdf.pages).fill(0));
  const [busy, setBusy] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const changed = turns.some((turn) => turn % 360);

  function turnOne(page: number) {
    setTurns(turns.map((turn, index) => (index === page ? turn + 90 : turn)));
    setAnnouncement(t.turned(page + 1, (turns[page]! + 90) % 360));
  }

  return (
    <div>
      <p className="visually-hidden" role="status">{announcement}</p>
      <div className="rotate-all">
        <p>{t.help}</p>
        <button type="button" className="button" disabled={busy} onClick={() => setTurns(turns.map((turn) => turn + 90))}>{t.all}</button>
      </div>
      <ul className="pdf-pages">
        {turns.map((turn, page) => (
          <li key={page}>
            <button type="button" className="rotate-page" aria-label={t.turn(page + 1)} disabled={busy} onClick={() => turnOne(page)}>
              <span className="rotate-sheet" style={{ rotate: `${turn}deg` }}>
                <PageThumb preview={pdf.preview} index={page} />
              </span>
              <span className="rotate-label"><RotateCw aria-hidden="true" />{pageLabel(page + 1)}</span>
            </button>
          </li>
        ))}
      </ul>

      <JobBar
        locale={locale}
        request={turns.join()}
        work={(signal) => rotateFile(pdf.file, turns.map((turn) => turn % 360), signal)}
        fileName={`${pdf.name}-${t.suffix}.pdf`}
        label={t.save}
        done={t.done}
        disabled={!changed}
        onBusy={setBusy}
      >
        <button type="button" className="button" disabled={busy || !changed} onClick={() => setTurns(turns.map(() => 0))}>{t.reset}</button>
      </JobBar>
      {!changed && <p className="help">{t.unchanged}</p>}
    </div>
  );
}
