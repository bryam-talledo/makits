import { useEffect, useRef, useState } from 'react';
import { dragHasFiles, isPlainText } from '../../shared/files';
import { formatNumber } from '../../shared/format';
import { analyzeText } from './processor';
import './word-counter.css';

/** A partir de aquí se espera una pausa al escribir antes de recontar. */
const DEBOUNCE_FROM = 50_000;
const MAX_FILE_BYTES = 5 * 1024 ** 2;

export default function WordCounter({ initialFile }: { initialFile?: File }) {
  const [text, setText] = useState('');
  const [stats, setStats] = useState(() => analyzeText(''));
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);
  const textarea = useRef<HTMLTextAreaElement>(null);
  const picker = useRef<HTMLInputElement>(null);

  // Lo escrito antes de que React se active ya está en el campo: se recupera aquí.
  useEffect(() => {
    if (initialFile) void openFile(initialFile);
    else if (textarea.current?.value) setText(textarea.current.value);
  }, []);

  useEffect(() => {
    if (text.length < DEBOUNCE_FROM) {
      setStats(analyzeText(text));
      return;
    }
    const timer = setTimeout(() => setStats(analyzeText(text)), 250);
    return () => clearTimeout(timer);
  }, [text]);

  async function openFile(file: File) {
    setError('');
    if (!isPlainText(file)) {
      setError('Ese archivo no es de texto. Abre un .txt o .md, o pega el texto directamente.');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setError('El archivo pasa de 5 MB. Divídelo o pega solo la parte que quieres contar.');
      return;
    }
    try {
      setText(await file.text());
    } catch {
      setError('No se pudo leer el archivo. Comprueba que siga en su carpeta y vuelve a abrirlo.');
    }
  }

  function clear() {
    setText('');
    setError('');
    textarea.current?.focus();
  }

  const secondary = [
    ['Caracteres', stats.characters],
    ['Sin espacios', stats.charactersNoSpaces],
    ['Oraciones', stats.sentences],
    ['Párrafos', stats.paragraphs],
  ] as const;

  return (
    <div
      className={`counter ${dragging ? 'is-dragging' : ''}`}
      onDragOver={(event) => {
        if (!dragHasFiles(event)) return;
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
      }}
      onDrop={(event) => {
        if (!dragHasFiles(event)) return;
        event.preventDefault();
        setDragging(false);
        const file = event.dataTransfer.files[0];
        if (file) void openFile(file);
      }}
    >
      <div className="counter-editor">
        <label htmlFor="counter-text">Tu texto</label>
        <textarea
          id="counter-text"
          ref={textarea}
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Escribe o pega tu texto aquí"
          spellCheck={false}
          autoComplete="off"
        />
        <div className="actions">
          <button type="button" className="button" onClick={() => picker.current?.click()}>
            Abrir un .txt
          </button>
          <button type="button" className="button button-quiet" onClick={clear} disabled={!text}>
            Borrar texto
          </button>
          <input
            ref={picker}
            type="file"
            accept=".txt,.md,text/plain"
            hidden
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = '';
              if (file) void openFile(file);
            }}
          />
        </div>
        {error && <p className="notice notice-error" role="alert">{error}</p>}
      </div>

      <dl className="counter-stats">
        <div className="counter-main">
          <dt>Palabras</dt>
          <dd>{formatNumber(stats.words)}</dd>
        </div>
        {secondary.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{formatNumber(value)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
