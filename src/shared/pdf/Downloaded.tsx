import { Download } from 'lucide-preact';
import { downloadBlob } from '../files';
import { formatBytes } from '../format';
import type { Locale } from '../i18n';
import SoftButton from '../ui/SoftButton';
import { texts } from './texts';

/** Aviso de que el archivo está listo y, si ya se descargó, la opción de hacerlo otra vez. */
export default function Downloaded({
  locale,
  result,
  fileName,
  done,
  again,
}: {
  locale: Locale;
  result: Blob;
  fileName: string;
  done: string;
  again: boolean;
}) {
  return (
    <p className="notice notice-done" role="status">
      <svg className="done-check" viewBox="0 0 44 44" aria-hidden="true">
        <circle cx="22" cy="22" r="20" />
        <path pathLength="1" d="M13 23l6 6 12-13" />
      </svg>
      <span>{done}, {formatBytes(locale, result.size)}.</span>
      {again && <SoftButton icon={Download} onClick={() => downloadBlob(result, fileName)}>{texts[locale].downloadAgain}</SoftButton>}
    </p>
  );
}
