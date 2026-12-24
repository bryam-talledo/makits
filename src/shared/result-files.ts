import { unzipSync } from 'fflate';

/**
 * Lo creado, como archivos para compartir o seguir en otra herramienta. Un ZIP se
 * abre: los navegadores no lo comparten y así llega cada archivo por separado.
 */
export async function toFiles(blob: Blob, name: string): Promise<File[]> {
  if (blob.type !== 'application/zip') return [new File([blob], name, { type: blob.type })];
  const entries = Object.entries(unzipSync(new Uint8Array(await blob.arrayBuffer())));
  return entries.map(([entry, bytes]) => new File([bytes as Uint8Array<ArrayBuffer>], entry, { type: 'application/pdf' }));
}
