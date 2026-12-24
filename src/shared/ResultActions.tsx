import { ArrowRight, Share2 } from 'lucide-preact';
import { useEffect, useRef, useState } from 'preact/compat';
import { continueWith } from './continue';
import type { Locale } from './i18n';
import { texts } from './texts';
import { ErrorNotice } from './ui/Notices';
import PointerText from './ui/PointerText';
import SoftButton from './ui/SoftButton';

/** Solo en pantallas táctiles: ahí se comparte a otra aplicación; en una computadora se descarga. */
const canShare = () =>
  matchMedia('(hover: none) and (pointer: coarse)').matches &&
  Boolean(navigator.canShare?.({ files: [new File([''], 'a.png', { type: 'image/png' })] }));

/** Lo que se puede hacer con un resultado sin descargarlo: compartirlo o seguir con él en otra herramienta. */
export default function ResultActions({
  locale,
  getFiles,
  disabled = false,
  hidden = false,
  continues = true,
}: {
  locale: Locale;
  /** Crea los archivos si aún no existen. Null si se canceló o falló, y ya se avisó. */
  getFiles: () => File[] | null | Promise<File[] | null>;
  disabled?: boolean;
  /** Todavía no hay nada que crear, o se está creando. */
  hidden?: boolean;
  /** Si otra herramienta puede abrir el resultado. */
  continues?: boolean;
}) {
  const t = texts[locale];
  const [shares, setShares] = useState(false);
  const [message, setMessage] = useState<'again' | 'failed' | null>(null);
  const refused = useRef(false);

  useEffect(() => setShares(canShare()), []);

  async function share() {
    setMessage(null);
    const files = await getFiles();
    if (!files) return;
    try {
      await navigator.share({ files });
      refused.current = false;
    } catch (error) {
      const { name } = error as DOMException;
      if (name === 'AbortError') return; // la persona cerró la ventana de compartir
      // El permiso de un toque caduca en segundos: si crear el archivo tardó más, hace falta otro toque.
      refused.current = name === 'NotAllowedError' && !refused.current;
      setMessage(refused.current ? 'again' : 'failed');
    }
  }

  async function next() {
    const files = await getFiles();
    if (files) continueWith(files);
  }

  if (hidden || (!shares && !continues)) return null;
  return (
    <>
      <div className="result-actions">
        {shares && <SoftButton icon={Share2} disabled={disabled} onClick={() => void share()}>{t.share}</SoftButton>}
        {continues && (
          <SoftButton icon={ArrowRight} data-continue disabled={disabled} onClick={() => void next()}>
            <PointerText mouse={t.continueWith} touch={t.continueShort} />
          </SoftButton>
        )}
      </div>
      {message === 'again' && <p className="notice" role="status">{t.shareAgain}</p>}
      <ErrorNotice>{message === 'failed' && t.shareFailed}</ErrorNotice>
    </>
  );
}
