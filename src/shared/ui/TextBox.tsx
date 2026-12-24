import { Check, Copy, Download } from 'lucide-preact';
import type { ReactNode } from 'preact/compat';
import IconButton from './IconButton';

/** Una caja de texto con su nombre y sus botones en una franja, dentro del mismo contorno. */
export default function TextBox({ label, actions, className = '', children }: { label: ReactNode; actions?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <div className={`text-box ${className}`.trim()}>
      <div className="text-box-head">
        {label}
        {actions}
      </div>
      {children}
    </div>
  );
}

/** Los iconos de un resultado: descargar y copiar, que se vuelve un ✓ al terminar. */
export function ResultButtons({
  labels,
  disabled,
  copied,
  onCopy,
  onDownload,
}: {
  labels: { copy: string; copied: string; download: string };
  disabled: boolean;
  copied: boolean;
  onCopy: () => void;
  onDownload: () => void;
}) {
  const copyLabel = copied ? labels.copied : labels.copy;
  return (
    <div className="icon-buttons">
      <IconButton icon={Download} label={labels.download} title={labels.download} disabled={disabled} onClick={onDownload} />
      <IconButton icon={copied ? Check : Copy} label={copyLabel} title={copyLabel} disabled={disabled} onClick={onCopy} />
    </div>
  );
}
