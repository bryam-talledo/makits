import { useState } from 'react';
import type { Locale } from '../../shared/i18n';
import { protectFile, unlockFile } from '../../shared/pdf/client';
import JobBar from '../../shared/pdf/JobBar';
import OnePdf, { type OpenedPdf } from '../../shared/pdf/OnePdf';
import { PdfError } from '../../shared/pdf/problem';
import { texts as pdfTexts } from '../../shared/pdf/texts';
import { texts } from './texts';
import './pdf-password.css';

export default function PdfPassword({ locale, initialFile }: { locale: Locale; initialFile?: File }) {
  return (
    <OnePdf locale={locale} initialFile={initialFile} allowLocked inPlace>
      {(pdf) => <Password pdf={pdf} locale={locale} />}
    </OnePdf>
  );
}

/** Si el PDF ya tiene contraseña, la quita; si no, se la pone. */
function Password({ pdf, locale }: { pdf: OpenedPdf; locale: Locale }) {
  const t = texts[locale];
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const mode = pdf.locked ? t.unlock : t.protect;

  return (
    <div className="pdf-password">
      <label className="label" htmlFor="pdf-password">{mode.label}</label>
      <input
        id="pdf-password"
        className="field"
        type={visible ? 'text' : 'password'}
        // No es una cuenta: el navegador no debe ofrecer guardarla ni rellenarla.
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        value={password}
        aria-describedby="pdf-password-help"
        onChange={(event) => setPassword(event.target.value)}
      />
      <label className="check">
        <input type="checkbox" autoComplete="off" checked={visible} onChange={(event) => setVisible(event.target.checked)} />
        {t.show}
      </label>
      <p id="pdf-password-help" className="help">{mode.help}</p>

      <JobBar
        locale={locale}
        request={password}
        work={(signal) => (pdf.locked ? unlockFile : protectFile)(pdf.file, password, signal)}
        fileName={`${pdf.name}-${mode.suffix}.pdf`}
        label={mode.action}
        done={mode.done}
        disabled={!password}
        // Con contraseña, las demás herramientas no podrían abrirlo.
        continues={pdf.locked}
        explain={(error) => (error instanceof PdfError && error.problem === 'password' ? pdfTexts[locale].password : undefined)}
      />
    </div>
  );
}
