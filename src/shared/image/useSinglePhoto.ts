import { useEffect, useRef, useState } from 'preact/compat';
import { useFileDrop } from '../useFileDrop';
import { usePaste } from '../usePaste';

/**
 * Lo común de las herramientas que trabajan con una sola foto: elegirla,
 * soltarla o pegarla, avisar si no se puede y poner su lienzo en la página.
 */
export function useSinglePhoto<Photo extends { canvas: HTMLCanvasElement }>({
  read,
  prepare,
  initialFile,
  messages,
  onOpen,
}: {
  /** Falla si el navegador no sabe leer la imagen. */
  read: (file: File) => Promise<Photo>;
  /** Descarga lo que hará falta para leerla. */
  prepare: () => void;
  initialFile?: File;
  messages: { onlyOne: string; onlyImages: string; unreadable: string };
  /** Se abrió otra foto: lo que se había marcado en la anterior ya no vale. */
  onOpen: () => void;
}) {
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState('');
  /** Para saber si sigue siendo la última que se eligió. */
  const latest = useRef(0);
  const board = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const openFiles = (files: File[]) => void open(files);
  const { dropping, dropProps } = useFileDrop(openFiles);
  usePaste(() => board.current!.isConnected, openFiles);

  useEffect(() => {
    prepare();
    if (initialFile) openFiles([initialFile]);
  }, []);

  // El lienzo ya está dibujado: se pone en la página tal cual, sin copiarlo.
  useEffect(() => {
    if (photo) frame.current?.prepend(photo.canvas);
    return () => photo?.canvas.remove();
  }, [photo]);

  async function open(files: File[]) {
    const file = files[0];
    if (!file) return;
    if (files.length > 1) return setError(messages.onlyOne);
    // Algunos sistemas no dicen de qué tipo es un archivo: se intenta abrir igual.
    if (file.type && !file.type.startsWith('image/')) return setError(messages.onlyImages);
    const turn = ++latest.current;
    setError('');
    setOpening(true);
    try {
      const next = await read(file);
      // Se abren en orden: si la siguiente falla, queda esta, y si no, la reemplaza.
      setPhoto(next);
      onOpen();
    } catch {
      if (turn === latest.current) setError(messages.unreadable);
    } finally {
      if (turn === latest.current) setOpening(false);
    }
  }

  return {
    photo,
    opening,
    error,
    setError,
    dropping,
    dropProps,
    openFiles,
    choose: () => picker.current?.click(),
    /** El contenedor de la herramienta, donde va el lienzo y el selector de archivos. */
    board,
    frame,
    picker,
  };
}
