import { useEffect, useRef } from 'preact/compat';

/** Recibe los archivos copiados, como una captura de pantalla, al pegarlos en cualquier punto de la página. */
export function usePaste(isActive: () => boolean, onFiles: (files: File[]) => void) {
  const latest = useRef({ isActive, onFiles });
  latest.current = { isActive, onFiles };

  useEffect(() => {
    function paste(event: ClipboardEvent) {
      const data = event.clipboardData;
      if (!data?.files.length || !latest.current.isActive()) return;
      // Word y Excel copian el texto y también su imagen: dentro de un campo se quiere el texto.
      const typing = event.target instanceof Element && event.target.matches('input, textarea');
      if (typing && data.types.includes('text/plain')) return;
      event.preventDefault();
      latest.current.onFiles(Array.from(data.files));
    }
    document.addEventListener('paste', paste);
    return () => document.removeEventListener('paste', paste);
  }, []);
}
