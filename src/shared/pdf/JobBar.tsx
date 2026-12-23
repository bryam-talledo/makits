import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Locale } from '../i18n';
import { ErrorNotice } from '../Notices';
import Downloaded from './Downloaded';
import { texts } from './texts';
import { useJob, type Work } from './useJob';

/** Barra con la acción principal: crea el archivo, lo descarga y cuenta cómo va. */
export default function JobBar({
  locale,
  work,
  request,
  steps = 1,
  fileName,
  label,
  done,
  disabled = false,
  explain,
  onBusy,
  children,
}: {
  locale: Locale;
  work: Work;
  /** Cambia cuando se pide otra cosa: lo ya creado deja de valer. */
  request: string;
  /** Cuánto llega a valer el avance. */
  steps?: number;
  fileName: string;
  label: string;
  done: string | ((result: Blob) => string);
  disabled?: boolean;
  /** Un mensaje propio para un fallo concreto. Sin él, sale el general. */
  explain?: (error: unknown) => string | undefined;
  onBusy?: (busy: boolean) => void;
  /** Otros botones. */
  children?: ReactNode;
}) {
  const t = texts[locale];
  const { progress, result, start, cancel, discard } = useJob();
  const [error, setError] = useState('');
  const latest = useRef(request);
  latest.current = request;

  useEffect(() => {
    discard();
    setError('');
  }, [request]);

  async function create() {
    setError('');
    onBusy?.(true);
    let reason: unknown;
    const succeeded = await start(fileName, (signal, onProgress) =>
      work(signal, onProgress).catch((failure: unknown) => {
        reason = failure;
        throw failure;
      }),
    );
    if (latest.current !== request) discard();
    else if (!succeeded) setError(explain?.(reason) ?? t.createFailed);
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
          <progress max={steps} value={progress} />
        </p>
      )}
      {result && <Downloaded locale={locale} result={result} fileName={fileName} done={typeof done === 'string' ? done : done(result)} />}
      <ErrorNotice>{error}</ErrorNotice>
    </div>
  );
}
