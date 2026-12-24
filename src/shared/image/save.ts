import { zipSync } from 'fflate';
import { downloadBlob } from '../files';

export interface NamedBlob {
  name: string;
  blob: Blob;
}

/** Dos fotos de carpetas distintas pueden llamarse igual: «foto.jpg» y «foto-2.jpg». */
export function uniqueNames(names: string[]): string[] {
  const used = new Set<string>();
  return names.map((name) => {
    const [, base, extension] = name.match(/^(.*?)(\.[^.]*)?$/s)!;
    let unique = name;
    for (let copy = 2; used.has(unique.toLowerCase()); copy++) unique = `${base}-${copy}${extension ?? ''}`;
    used.add(unique.toLowerCase());
    return unique;
  });
}

/** Para compartirlas o seguir con ellas en otra herramienta. */
export function asFiles(files: NamedBlob[]): File[] {
  const names = uniqueNames(files.map(({ name }) => name));
  return files.map(({ blob }, index) => new File([blob], names[index]!, { type: blob.type }));
}

/** Una imagen se descarga tal cual; varias, juntas en un ZIP, porque el navegador puede bloquear muchas descargas seguidas. */
export async function saveAll(files: NamedBlob[], zipName: string) {
  if (files.length === 1) return downloadBlob(files[0]!.blob, files[0]!.name);
  const names = uniqueNames(files.map(({ name }) => name));
  const entries: Record<string, Uint8Array> = {};
  for (const [index, { blob }] of files.entries()) entries[names[index]!] = new Uint8Array(await blob.arrayBuffer());
  // Sin comprimir: una imagen ya viene comprimida por dentro.
  downloadBlob(new Blob([zipSync(entries, { level: 0 }) as Uint8Array<ArrayBuffer>], { type: 'application/zip' }), `${zipName}.zip`);
}
