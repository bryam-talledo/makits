const hasExtension = (file: File, extensions: string[]) =>
  extensions.some((extension) => file.name.toLowerCase().endsWith(extension));

export const isPdf = (file: File) =>
  file.type === 'application/pdf' || hasExtension(file, ['.pdf']);

export const isMarkdown = (file: File) =>
  file.type === 'text/markdown' || hasExtension(file, ['.md', '.markdown']);

export const isPlainText = (file: File) =>
  file.type === 'text/plain' || hasExtension(file, ['.txt']) || isMarkdown(file);

export const isImage = (file: File) =>
  file.type.startsWith('image/') || hasExtension(file, ['.heic', '.heif']);

/** Para nombrar lo que se descarga: el nombre del original más lo que se hizo con él. */
export const withoutExtension = (name: string) => name.replace(/(.)\.[^.]*$/, '$1');

/** Distingue arrastrar archivos desde el sistema de arrastrar algo de la propia página. */
export const dragHasFiles = (event: { dataTransfer: DataTransfer | null }) =>
  Array.from(event.dataTransfer?.types ?? []).includes('Files');

export function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  // Se libera después: revocarla de inmediato cancela la descarga en algunos navegadores.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
