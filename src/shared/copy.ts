import { useState } from 'preact/compat';

/** Copia al portapapeles y recuerda qué se copió, para que el botón lo confirme. */
export function useCopy() {
  const [copied, setCopied] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  async function copy(text: string, id = 'text') {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id);
      setFailed(false);
    } catch {
      setCopied(null);
      setFailed(true);
    }
  }

  function reset() {
    setCopied(null);
    setFailed(false);
  }

  return { copied, failed, copy, reset };
}
