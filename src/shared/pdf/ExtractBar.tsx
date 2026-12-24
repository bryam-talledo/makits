import type { ReactNode } from 'preact/compat';
import type { Locale } from '../i18n';
import { extractParts } from './client';
import JobBar from './JobBar';
import type { Part } from './pdf.worker';

/** Crea uno o varios PDF con páginas del original. */
export default function ExtractBar({
  file,
  parts,
  ...bar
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
  return (
    <JobBar
      {...bar}
      continues={parts.length === 1}
      request={JSON.stringify(parts)}
      steps={parts.length + 1}
      work={(signal, onProgress) => extractParts(file, parts, signal, onProgress)}
    />
  );
}
