import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { dragHasFiles, isPdf, isPlainText } from '../shared/files';
import { plural } from '../shared/format';
import { categories, type Category } from '../shared/tool';
import { mergePdf } from '../tools/merge-pdf/tool';
import { wordCounter } from '../tools/word-counter/tool';
import { searchTools } from './tools';
import './catalog.css';

// El código de cada herramienta se descarga solo si hace falta.
const MergePdf = lazy(() => import('../tools/merge-pdf/MergePdf'));
const WordCounter = lazy(() => import('../tools/word-counter/WordCounter'));

const slug = (category: Category) => category.toLowerCase();

type Opened = { tool: 'merge-pdf'; files: File[] } | { tool: 'word-counter'; file: File };

/**
 * Los archivos elegidos viven en la memoria de esta página y se perderían al
 * navegar a otra. Por eso la herramienta se abre aquí mismo.
 */
export default function Home({ mascot }: { mascot: string }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Category | null>(null);
  const [opened, setOpened] = useState<Opened | null>(null);
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);
  const picker = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const filters = useRef<HTMLDivElement>(null);
  const matches = searchTools(query);
  const results = filter ? matches.filter((tool) => tool.category === filter) : matches;

  // El filtro vive en la dirección (?tipo=pdf): se conserva al volver atrás y se puede compartir.
  useEffect(() => {
    const type = new URLSearchParams(location.search).get('tipo');
    setFilter(categories.find((category) => slug(category) === type) ?? null);
  }, []);

  // En móvil los filtros se deslizan: el elegido siempre queda a la vista.
  useEffect(() => {
    const row = filters.current;
    const active = row?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (row && active) row.scrollLeft = active.offsetLeft - (row.clientWidth - active.offsetWidth) / 2;
  }, [filter, opened]);

  function choose(category: Category | null) {
    setFilter(category);
    const url = new URL(location.href);
    if (category) url.searchParams.set('tipo', slug(category));
    else url.searchParams.delete('tipo');
    history.replaceState(history.state, '', url);
  }

  function showAll() {
    setQuery('');
    choose(null);
    search.current?.focus();
  }

  function open(files: File[]) {
    if (!files.length) return;
    setError('');
    if (files.every(isPdf)) setOpened({ tool: 'merge-pdf', files });
    else if (files.length === 1 && isPlainText(files[0]!)) setOpened({ tool: 'word-counter', file: files[0]! });
    else {
      setError('Por ahora puedes abrir uno o varios PDF, o un solo archivo de texto (.txt o .md).');
      document.getElementById('abrir-archivo')?.scrollIntoView({ block: 'center' });
    }
  }

  // Soltar un archivo en cualquier punto de la portada lo abre.
  useEffect(() => {
    if (opened) {
      heading.current?.focus();
      return;
    }
    const over = (event: DragEvent) => {
      if (!dragHasFiles(event)) return;
      event.preventDefault();
      setDragging(true);
    };
    const leave = (event: DragEvent) => {
      if (!event.relatedTarget) setDragging(false);
    };
    const drop = (event: DragEvent) => {
      if (!dragHasFiles(event)) return;
      event.preventDefault();
      setDragging(false);
      open(Array.from(event.dataTransfer!.files));
    };
    document.addEventListener('dragover', over);
    document.addEventListener('dragleave', leave);
    document.addEventListener('drop', drop);
    return () => {
      document.removeEventListener('dragover', over);
      document.removeEventListener('dragleave', leave);
      document.removeEventListener('drop', drop);
    };
  }, [opened]);

  if (opened) {
    const tool = opened.tool === 'merge-pdf' ? mergePdf : wordCounter;
    return (
      <div className="wrap tool">
        <button type="button" className="link tool-back" onClick={() => setOpened(null)}>
          Volver a las herramientas
        </button>
        <h1 ref={heading} tabIndex={-1}>{tool.name}</h1>
        <p className="tool-summary">{tool.summary}</p>
        <Suspense fallback={<p className="notice">Abriendo la herramienta</p>}>
          {opened.tool === 'merge-pdf' ? (
            <MergePdf initialFiles={opened.files} />
          ) : (
            <WordCounter initialFile={opened.file} />
          )}
        </Suspense>
      </div>
    );
  }

  return (
    <>
      {dragging && <div className="drop-overlay" aria-hidden="true">Suelta el archivo para abrirlo</div>}

      <section className="hero">
        <div className="wrap hero-inner">
          <div className="hero-text">
            <h1>¿Qué necesitas hacer hoy?</h1>
            <p className="hero-intro">Herramientas sencillas para el día a día, directo en tu navegador.</p>
            <a className="button button-primary hero-action" href="#herramientas">Ver herramientas</a>
          </div>
          <img src={mascot} alt="" width="340" height="340" />
        </div>
      </section>

      <section className="wrap tools" id="herramientas" aria-labelledby="tools-title">
        <h2 id="tools-title">Herramientas</h2>

        <div className="tools-bar">
          <div className="filters" ref={filters} role="group" aria-label="Filtrar por tipo">
            {[null, ...categories].map((category) => {
              const count = category
                ? matches.filter((tool) => tool.category === category).length
                : matches.length;
              return (
                <button
                  key={category ?? 'todas'}
                  type="button"
                  aria-pressed={filter === category}
                  onClick={() => choose(category)}
                >
                  {category ?? 'Todas'} <span>{count}</span>
                </button>
              );
            })}
          </div>
          <input
            ref={search}
            type="search"
            aria-label="Buscar herramientas"
            placeholder="Buscar"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && query.trim() && results[0]) location.assign(results[0].path);
            }}
          />
        </div>

        <p className="visually-hidden" role="status">{plural(results.length, 'herramienta', 'herramientas')}</p>

        <dl className="catalog">
          {categories.map((category) => {
            const group = results.filter((tool) => tool.category === category);
            if (!group.length) return null;
            return (
              <div key={category}>
                <dt>{category}</dt>
                {group.map((tool) => (
                  <dd key={tool.path}>
                    <a href={tool.path}>
                      <strong>{tool.name}</strong>
                      <span>{tool.summary}</span>
                    </a>
                  </dd>
                ))}
              </div>
            );
          })}
        </dl>

        {results.length === 0 && (
          <div className="tools-empty">
            <p>
              No encontramos «{query.trim()}»{filter ? ` en ${filter}` : ''}.
            </p>
            <button type="button" className="button" onClick={showAll}>Ver todas las herramientas</button>
          </div>
        )}

        <p className="tools-open" id="abrir-archivo">
          ¿Ya tienes un archivo?{' '}
          <button type="button" className="link" onClick={() => picker.current?.click()}>
            Ábrelo
          </button>{' '}
          y te llevamos a su herramienta.
        </p>
        {error && <p className="notice-error" role="alert">{error}</p>}
        <input
          ref={picker}
          type="file"
          accept=".pdf,.txt,.md,application/pdf,text/plain"
          multiple
          hidden
          onChange={(event) => {
            const files = Array.from(event.target.files ?? []);
            event.target.value = '';
            open(files);
          }}
        />
      </section>
    </>
  );
}
