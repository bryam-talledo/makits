import { useEffect, useRef, useState, type ReactNode } from 'preact/compat';
import type { Locale } from '../i18n';
import { toFiles } from '../result-files';
import ResultActions from '../ResultActions';
import StackUp from '../StackUp';
import Button from '../ui/Button';
import DownloadButton, { useArrived } from '../ui/DownloadButton';
import { ErrorNotice } from '../ui/Notices';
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
  joined = 0,
  tell,
  hint,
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
  done: string;
  disabled?: boolean;
  /** Un mensaje propio para un fallo concreto. Sin él, sale el general. */
  explain?: (error: unknown) => string | undefined;
  /** Si otra herramienta puede abrir lo creado. */
  continues?: boolean;
  /** Cuántos archivos se juntan en el resultado. Con dos o más, se ven apilarse. */
  joined?: number;
  /** Qué se está haciendo, según el avance. Sin él, que se prepara la descarga. */
  tell?: (progress: number) => string;
  /** Se ve mientras no haya nada en marcha ni creado: qué falta o qué saldrá. */
  hint?: ReactNode;
  onBusy?: (busy: boolean) => void;
  /** Otros botones. */
  children?: ReactNode;
}) {
  const t = texts[locale];
  const { progress, result, downloaded, make, download, cancel, discard } = useJob();
  const [error, setError] = useState('');
  const [arrived, arrive] = useArrived();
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
    if (!blob) return;
    download(blob, fileName);
    arrive();
  }

  async function getFiles() {
    const blob = await create();
    return blob && toFiles(blob, fileName);
  }

  return (
    <div className="action-bar">
      {result && joined > 1 && <StackUp count={joined} />}
      <div className="actions">
        {progress === null ? (
          <DownloadButton arrived={arrived} disabled={disabled} onClick={() => void createAndDownload()}>{label}</DownloadButton>
        ) : (
          <Button onClick={cancel}>{t.cancel}</Button>
        )}
        {children}
      </div>
      <ResultActions locale={locale} getFiles={getFiles} hidden={disabled || progress !== null} continues={continues} />
      {progress !== null && (
        <p className="notice" role="status">
          {tell?.(progress) ?? t.preparing}
          <progress max={steps} value={progress} />
        </p>
      )}
      {progress === null && !result && hint}
      {result && <Downloaded locale={locale} result={result} fileName={fileName} done={done} again={downloaded} />}
      <ErrorNotice>{error}</ErrorNotice>
    </div>
  );
}
