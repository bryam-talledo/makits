/** Por encima, resaltar los dos textos a la vez deja la página parada varios segundos. */
export const MAX_FILE_BYTES = 2 * 1024 ** 2;

/** Formatos que por dentro son texto, pero no el que la persona escribió. */
const DISGUISED = /^(%PDF-|\{\\rtf)/;
/** Caracteres de control que ningún texto lleva: delatan una imagen, un ZIP, un Word… */
const CONTROL = /[\x00-\x08\x0e-\x1a\x1c-\x1f]/;

/**
 * El texto de un archivo, o null si no es de texto. Se decide por el contenido y
 * no por la extensión: así sirve cualquier código, configuración o registro.
 */
export function decodeText(bytes: Uint8Array): string | null {
  const text = decode(bytes);
  return DISGUISED.test(text) || CONTROL.test(text) ? null : text.replace(/\r\n?/g, '\n');
}

function decode(bytes: Uint8Array): string {
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder('utf-16le').decode(bytes);
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return new TextDecoder('utf-16be').decode(bytes);
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    // Los programas antiguos de Windows guardaban así las tildes y las eñes.
    return new TextDecoder('windows-1252').decode(bytes);
  }
}
