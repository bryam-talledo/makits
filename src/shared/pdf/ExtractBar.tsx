import { useEffect, useRef, useState, type ReactNode } from 'react';
import { downloadBlob } from '../files';
import { formatBytes } from '../format';
import type { Locale } from '../i18n';
import { extractParts } from './client';
import type { Part } from './pdf.worker';
import { texts } from './texts';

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
  const [progress, setProgress] = useState<number | null>(null);
  const [result, setResult] = useState<Blob | null>(null);
  const [failed, setFailed] = useState(false);
  const running = useRef<AbortController | null>(null);
  const request = JSON.stringify(parts);

  // Lo ya creado deja de valer en cuanto se pide otra cosa.
  useEffect(() => {
    setResult(null);
    setFailed(false);
  }, [request]);
  useEffect(() => () => running.current?.abort(), []);

  async function create() {
    const controller = new AbortController();
    running.current = controller;
    setResult(null);
    setFailed(false);
    setProgress(0);
    onBusy?.(true);
    try {
      const blob = await extractParts(file, parts, controller.signal, setProgress);
      setResult(blob);
      downloadBlob(blob, fileName);
    } catch {
      if (!controller.signal.aborted) setFailed(true);
    } finally {
      setProgress(null);
      onBusy?.(false);
    }
  }

  return (
    <div className="action-bar">
      <div className="actions">
        {progress === null ? (
          <button type="button" className="button button-primary" disabled={disabled} onClick={create}>{label}</button>
        ) : (
          <button type="button" className="button" onClick={() => running.current?.abort()}>{t.cancel}</button>
        )}
        {children}
      </div>
      {progress !== null && (
        <p className="notice" role="status">
          {t.preparing}
          <progress max={parts.length + 1} value={progress} />
        </p>
      )}
      {result && (
        <p className="notice notice-done" role="status">
          <span>{done}, {formatBytes(locale, result.size)}.</span>
          <button type="button" className="link" onClick={() => downloadBlob(result, fileName)}>{t.downloadAgain}</button>
        </p>
      )}
      {failed && <p className="notice notice-error" role="alert">{t.createFailed}</p>}
    </div>
  );
}
