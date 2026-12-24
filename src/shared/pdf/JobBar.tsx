import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Locale } from '../i18n';
import { ErrorNotice } from '../Notices';
import { toFiles } from '../result-files';
import ResultActions from '../ResultActions';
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
  continues = true,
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
  /** Si otra herramienta puede abrir lo creado. */
  continues?: boolean;
  onBusy?: (busy: boolean) => void;
  /** Otros botones. */
  children?: ReactNode;
}) {
  const t = texts[locale];
  const { progress, result, downloaded, make, download, cancel, discard } = useJob();
  const [error, setError] = useState('');
  const latest = useRef(request);
  latest.current = request;

  useEffect(() => {
    discard();
    setError('');
  }, [request]);

  /** Null si se canceló o falló. */
  async function create(): Promise<Blob | null> {
    setError('');
    onBusy?.(true);
    try {
      return await make(work);
    } catch (failure) {
      if (latest.current === request) setError(explain?.(failure) ?? t.createFailed);
      return null;
    } finally {
      if (latest.current !== request) discard();
      onBusy?.(false);
    }
  }

  async function createAndDownload() {
    const blob = await create();
    if (blob) download(blob, fileName);
  }

  async function getFiles() {
    const blob = await create();
    return blob && toFiles(blob, fileName);
  }

  return (
    <div className="action-bar">
      <div className="actions">
        {progress === null ? (
          <button type="button" className="button button-primary" disabled={disabled} onClick={() => void createAndDownload()}>{label}</button>
        ) : (
          <button type="button" className="button" onClick={cancel}>{t.cancel}</button>
        )}
        {children}
      </div>
      <ResultActions locale={locale} getFiles={getFiles} hidden={disabled || progress !== null} continues={continues} />
      {progress !== null && (
        <p className="notice" role="status">
          {t.preparing}
          <progress max={steps} value={progress} />
        </p>
      )}
      {result && <Downloaded locale={locale} result={result} fileName={fileName} done={typeof done === 'string' ? done : done(result)} again={downloaded} />}
      <ErrorNotice>{error}</ErrorNotice>
    </div>
  );
}
