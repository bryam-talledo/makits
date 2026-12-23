import type { CleanImage } from '../../shared/image/clean';
import type { Exif, Tags } from '../../shared/image/tiff';

export interface HiddenData {
  /** Latitud y longitud, en grados. */
  place?: [number, number];
  camera?: string;
  /** Como la escribe la cámara, sin zona horaria: «2026-12-23 14:05». */
  date?: string;
  program?: string;
  author?: string;
  /** Hay algo más, que no se detalla: otras etiquetas, comentarios, ediciones… */
  others: boolean;
}

const TAG = { make: 0x010f, model: 0x0110, program: 0x0131, date: 0x0132, author: 0x013b, taken: 0x9003 };
/** Dicen cómo mostrar la foto o apuntan a otra tabla: no cuentan nada de nadie. */
const TECHNICAL = new Set([0x0100, 0x0101, 0x0112, 0x011a, 0x011b, 0x0128, 0x0213, 0x8769, 0x8825, 0x9000, 0x9101, 0xa000, 0xa001, 0xa002, 0xa003]);

const textOf = (tags: Tags, tag: number) => {
  const value = tags.get(tag);
  return typeof value === 'string' && value ? value : undefined;
};

/** «Apple» y «Apple iPhone 15» no se juntan: muchos modelos ya empiezan por la marca. */
function cameraOf(main: Tags) {
  const [make, model] = [textOf(main, TAG.make), textOf(main, TAG.model)];
  if (!make || !model) return model ?? make;
  return model.toLowerCase().startsWith(make.toLowerCase()) ? model : `${make} ${model}`;
}

function placeOf({ gps }: Exif): [number, number] | undefined {
  const degrees = (reference: number, tag: number, negative: string) => {
    const parts = gps.get(tag);
    if (!Array.isArray(parts) || !parts.length) return NaN;
    const [whole = 0, minutes = 0, seconds = 0] = parts;
    return (whole + minutes / 60 + seconds / 3600) * (textOf(gps, reference) === negative ? -1 : 1);
  };
  const [latitude, longitude] = [degrees(1, 2, 'S'), degrees(3, 4, 'W')];
  return Number.isFinite(latitude) && Number.isFinite(longitude) ? [latitude, longitude] : undefined;
}

/** Null si la foto no llevaba nada escondido. */
export function hiddenData({ exif, others }: CleanImage): HiddenData | null {
  if (!exif) return others ? { others } : null;
  const { main, gps } = exif;
  const known = { place: placeOf(exif), camera: cameraOf(main), program: textOf(main, TAG.program), author: textOf(main, TAG.author) };
  const date = (textOf(main, TAG.taken) ?? textOf(main, TAG.date))?.match(/^(\d{4}):(\d\d):(\d\d) (\d\d:\d\d)/);
  const named = new Set<number>(Object.values(TAG));
  const more = [...main.keys()].some((tag) => !named.has(tag) && !TECHNICAL.has(tag)) || (gps.size > 0 && !known.place);
  const result = { ...known, date: date ? `${date[1]}-${date[2]}-${date[3]} ${date[4]}` : undefined, others: others || more };
  return Object.values(result).some(Boolean) ? result : null;
}
