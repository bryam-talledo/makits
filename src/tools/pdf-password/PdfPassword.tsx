import { useState } from 'preact/compat';
import type { Locale } from '../../shared/i18n';
import { protectFile, unlockFile } from '../../shared/pdf/client';
import JobBar from '../../shared/pdf/JobBar';
import OnePdf, { type OpenedPdf } from '../../shared/pdf/OnePdf';
import { PdfError } from '../../shared/pdf/problem';
import { texts as pdfTexts } from '../../shared/pdf/texts';
import Checkbox from '../../shared/ui/Checkbox';
import TextField from '../../shared/ui/TextField';
import { texts } from './texts';
import './pdf-password.css';

export default function PdfPassword({ locale, initialFile }: { locale: Locale; initialFile?: File }) {
  return (
    <OnePdf locale={locale} initialFile={initialFile} allowLocked inPlace showsPages={false}>
      {(pdf) => <Password pdf={pdf} locale={locale} />}
    </OnePdf>
  );
}

/** Si el PDF ya tiene contraseña, la quita; si no, se la pone. */
function Password({ pdf, locale }: { pdf: OpenedPdf; locale: Locale }) {
  const t = texts[locale];
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  /** La última contraseña probada no abrió el PDF: el campo se sacude. */
  const [wrong, setWrong] = useState(false);
  const mode = pdf.locked ? t.unlock : t.protect;

  return (
    <div className="pdf-password">
      <TextField
        id="pdf-password"
        label={mode.label}
        help={mode.help}
        type={visible ? 'text' : 'password'}
        // No es una cuenta: el navegador no debe ofrecer guardarla ni rellenarla.
        autoComplete="off"
        autoCapitalize="none"
        spellcheck={false}
        value={password}
        onChange={(value) => { setPassword(value); setWrong(false); }}
        aria-invalid={wrong || undefined}
      >
        <Checkbox checked={visible} onChange={setVisible}>{t.show}</Checkbox>
      </TextField>

      <JobBar
        locale={locale}
        request={password}
        work={(signal) => {
          setWrong(false);
          return (pdf.locked ? unlockFile : protectFile)(pdf.file, password, signal);
        }}
        fileName={`${pdf.name}-${mode.suffix}.pdf`}
        label={mode.action}
        done={mode.done}
        disabled={!password}
        // Con contraseña, las demás herramientas no podrían abrirlo.
        continues={pdf.locked}
        explain={(error) => {
          if (!(error instanceof PdfError && error.problem === 'password')) return undefined;
          setWrong(true);
          return pdfTexts[locale].password;
        }}
      />
    </div>
  );
}
