import { Download } from 'lucide-react';
import { downloadBlob } from '../files';
import { formatBytes } from '../format';
import type { Locale } from '../i18n';
import SoftButton from '../SoftButton';
import { texts } from './texts';

/** Aviso de que el archivo está listo, con la opción de descargarlo otra vez. */
export default function Downloaded({ locale, result, fileName, done }: { locale: Locale; result: Blob; fileName: string; done: string }) {
  return (
    <p className="notice notice-done" role="status">
      <span>{done}, {formatBytes(locale, result.size)}.</span>
      <SoftButton icon={Download} onClick={() => downloadBlob(result, fileName)}>{texts[locale].downloadAgain}</SoftButton>
    </p>
  );
}
