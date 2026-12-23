import { useEffect, useState, type ReactNode } from 'react';
import type { Locale } from '../i18n';
import { ErrorNotice } from '../Notices';
import { extractParts } from './client';
import Downloaded from './Downloaded';
import type { Part } from './pdf.worker';
import { texts } from './texts';
import { useJob } from './useJob';

/** Barra con la acción principal: crea los PDF, los descarga y cuenta cómo va. */
export default function ExtractBar({
  locale,
  file,
  parts,
  fileName,
  label,
  done,
  disabled,
  onBusy,
  children,
}: {
  locale: Locale;
  file: File;
  parts: Part[];
  fileName: string;
  label: string;
  done: string;
  disabled: boolean;
  onBusy?: (busy: boolean) => void;
  children?: ReactNode;
}) {
  const t = texts[locale];
  const { progress, result, start, cancel, discard } = useJob();
  const [failed, setFailed] = useState(false);
  const request = JSON.stringify(parts);

  // Lo ya creado deja de valer en cuanto se pide otra cosa.
  useEffect(() => {
    discard();
    setFailed(false);
  }, [request]);

  async function create() {
    setFailed(false);
    onBusy?.(true);
    const succeeded = await start(fileName, (signal, onProgress) => extractParts(file, parts, signal, onProgress));
    setFailed(!succeeded);
    onBusy?.(false);
  }

  return (
    <div className="action-bar">
      <div className="actions">
        {progress === null ? (
          <button type="button" className="button button-primary" disabled={disabled} onClick={create}>{label}</button>
        ) : (
          <button type="button" className="button" onClick={cancel}>{t.cancel}</button>
        )}
        {children}
      </div>
      {progress !== null && (
        <p className="notice" role="status">
          {t.preparing}
          <progress max={parts.length + 1} value={progress} />
        </p>
      )}
      {result && <Downloaded locale={locale} result={result} fileName={fileName} done={done} />}
      <ErrorNotice>{failed && t.createFailed}</ErrorNotice>
    </div>
  );
}
