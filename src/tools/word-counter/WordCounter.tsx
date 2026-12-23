import { useEffect, useRef, useState } from 'react';
import { dragHasFiles, isPlainText } from '../../shared/files';
import { formatNumber } from '../../shared/format';
import type { Locale } from '../../shared/i18n';
import { analyzeText } from './processor';
import { texts } from './texts';
import './word-counter.css';

/** A partir de aquí se espera una pausa al escribir antes de recontar. */
const DEBOUNCE_FROM = 50_000;
const MAX_FILE_BYTES = 5 * 1024 ** 2;

export default function WordCounter({ locale, initialFile }: { locale: Locale; initialFile?: File }) {
  const t = texts[locale];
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
      setError(t.notText);
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setError(t.tooBig);
      return;
    }
    try {
      setText(await file.text());
    } catch {
      setError(t.unreadable);
    }
  }

  function clear() {
    setText('');
    setError('');
    textarea.current?.focus();
  }

  const secondary = [
    [t.characters, stats.characters],
    [t.noSpaces, stats.charactersNoSpaces],
    [t.sentences, stats.sentences],
    [t.paragraphs, stats.paragraphs],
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
        <label htmlFor="counter-text">{t.label}</label>
        <textarea
          id="counter-text"
          ref={textarea}
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder={t.placeholder}
          spellCheck={false}
          autoComplete="off"
        />
        <div className="actions">
          <button type="button" className="button" onClick={() => picker.current?.click()}>
            {t.open}
          </button>
          <button type="button" className="button button-quiet" onClick={clear} disabled={!text}>
            {t.clear}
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
          <dt>{t.words}</dt>
          <dd>{formatNumber(locale, stats.words)}</dd>
        </div>
        {secondary.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{formatNumber(locale, value)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
