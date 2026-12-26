import { useEffect, useRef, useState } from 'preact/compat';
import { isImage } from '../files';
import type { Locale } from '../i18n';
import { move } from '../reorder';
import { canDrawInWorker, workerTask } from '../background';
import { shrink } from './canvas';
import { openReduced } from './open';
import { texts } from './texts';

export interface ImageItem {
  id: number;
  file: File;
  /** Grados que la giró la persona. Sigue sumando después de 360: así la miniatura siempre gira hacia el mismo lado. */
  turn: number;
  /** Se sabe cuando termina de abrirse. Con `width: 0`, el navegador no pudo. */
  opened?: { width: number; height: number; thumb: string };
}

/** Lado mayor de las miniaturas: el doble de lo que miden, para que se vean nítidas. */
const THUMB = 144;

const opener = workerTask(() => new Worker(new URL('./open.worker.ts', import.meta.url), { type: 'module' }), openReduced, canDrawInWorker);

async function open(file: File) {
  try {
    const { width, height, bitmap } = await opener.run({ file, longest: THUMB });
    // La CSP no permite blob: en <img>, pero sí data:.
    const thumb = shrink(bitmap).canvas.toDataURL('image/webp', 0.8);
    bitmap.close();
    return { width, height, thumb };
  } catch {
    return { width: 0, height: 0, thumb: '' };
  }
}

let nextId = 0;

/** Una lista de imágenes que se abren de una en una, para no llenar la memoria. */
export function useImages(locale: Locale, initialFiles?: File[]) {
  const t = texts[locale];
  const [items, setItems] = useState<ImageItem[]>([]);
  const [error, setError] = useState('');
  const [announcement, setAnnouncement] = useState('');
  const queue = useRef(Promise.resolve());
  const removed = useRef(new Set<number>());

  useEffect(() => {
    opener.prepare();
    if (initialFiles?.length) add(initialFiles);
  }, []);

  function add(files: File[]) {
    const images = files.filter(isImage);
    const skipped = files.length - images.length;
    setError(skipped === 0 ? '' : images.length ? t.skipped(skipped) : t.onlyImages);
    const added = images.map((file) => ({ id: nextId++, file, turn: 0 }));
    setItems((current) => [...current, ...added]);
    for (const { id, file } of added) {
      queue.current = queue.current.then(async () => {
        if (removed.current.has(id)) return;
        const opened = await open(file);
        setItems((current) => current.map((item) => (item.id === id ? { ...item, opened } : item)));
      });
    }
  }

  function remove({ id, file }: ImageItem) {
    removed.current.add(id);
    setItems((current) => current.filter((item) => item.id !== id));
    setAnnouncement(t.removed(file.name));
  }

  function place(from: number, to: number) {
    if (to < 0 || to >= items.length || from === to) return;
    setItems(move(items, from, to));
    setAnnouncement(t.moved(items[from]!.file.name, to + 1, items.length));
  }

  function rotate({ id, file, turn }: ImageItem) {
    setItems((current) => current.map((item) => (item.id === id ? { ...item, turn: item.turn + 90 } : item)));
    setAnnouncement(t.turned(file.name, (turn + 90) % 360));
  }

  return {
    items,
    /** Las que se pueden usar, en su orden. */
    usable: items.filter((item) => item.opened?.width),
    opening: items.some((item) => !item.opened),
    error,
    announcement,
    add,
    remove,
    place,
    rotate,
  };
}

export type Images = ReturnType<typeof useImages>;
