import { ArrowLeft } from 'lucide-react';
import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { dragHasFiles, isPdf, isPlainText } from '../shared/files';
import type { Locale } from '../shared/i18n';
import { recordVisit } from '../shared/recents';
import { texts as sharedTexts } from '../shared/texts';
import { categories, type Category, type Tool } from '../shared/tool';
import { mergePdf } from '../tools/merge-pdf/tool';
import { organizePdf } from '../tools/organize-pdf/tool';
import { splitPdf } from '../tools/split-pdf/tool';
import { wordCounter } from '../tools/word-counter/tool';
import { useFavorites } from './favorites';
import { texts } from './texts';
import ToolCard from './ToolCard';
import { searchTools } from './tools';
import './catalog.css';

// El código de cada herramienta se descarga solo si hace falta.
const MergePdf = lazy(() => import('../tools/merge-pdf/MergePdf'));
const OrganizePdf = lazy(() => import('../tools/organize-pdf/OrganizePdf'));
const SplitPdf = lazy(() => import('../tools/split-pdf/SplitPdf'));
const WordCounter = lazy(() => import('../tools/word-counter/WordCounter'));

/** Con un solo PDF se puede hacer cualquiera de estas tres cosas: se pregunta cuál. */
const pdfTools = [mergePdf, splitPdf, organizePdf];

interface Opened {
  files: File[];
  /** Sin herramienta todavía: falta elegir qué hacer con el archivo. */
  tool?: Tool;
}

/**
 * Los archivos elegidos viven en la memoria de esta página y se perderían al
 * navegar a otra. Por eso la herramienta se abre aquí mismo.
 */
export default function Home({ mascot, locale }: { mascot: string; locale: Locale }) {
  const t = texts[locale];
  const slug = (category: Category) => t.categories[category].toLowerCase();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Category | null>(null);
  const [opened, setOpened] = useState<Opened | null>(null);
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);
  const picker = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const filters = useRef<HTMLDivElement>(null);
  const { favorites, loaded, toggle } = useFavorites();
  const favoritesBox = useRef<HTMLElement>(null);
  /** La estrella recién pulsada en el listado y su altura en pantalla. */
  const pressed = useRef<{ star: HTMLElement; top: number } | null>(null);
  /** El lugar de la estrella recién quitada en la sección de favoritos. */
  const removed = useRef<number | null>(null);
  const matches = searchTools(query, locale);
  const results = filter ? matches.filter((tool) => tool.category === filter) : matches;

  // Favoritos está encima del listado: al crecer o encogerse no debe mover lo que se está mirando.
  useLayoutEffect(() => {
    if (!pressed.current) return;
    const { star, top } = pressed.current;
    pressed.current = null;
    window.scrollBy({ top: star.getBoundingClientRect().top - top, behavior: 'instant' });
  }, [favorites.length]);
  useLayoutEffect(() => {
    const box = favoritesBox.current?.getBoundingClientRect();
    // Al volver atrás, la página puede abrirse ya más abajo de donde aparece la sección.
    if (box && box.top < -1) window.scrollBy({ top: box.height, behavior: 'instant' });
  }, [loaded]);

  // La tarjeta quitada desaparece de la sección: el foco pasa a la siguiente, o al listado si era la última.
  useEffect(() => {
    if (removed.current === null) return;
    const stars = favoritesBox.current?.querySelectorAll<HTMLElement>('.star');
    (stars?.[Math.min(removed.current, stars.length - 1)] ?? search.current)?.focus({ preventScroll: true });
    removed.current = null;
  }, [favorites.length]);

  // El filtro vive en la dirección (?tipo=pdf): se conserva al volver atrás y se puede compartir.
  useEffect(() => {
    const type = new URLSearchParams(location.search).get(t.filterParam);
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
    if (category) url.searchParams.set(t.filterParam, slug(category));
    else url.searchParams.delete(t.filterParam);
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
    if (files.every(isPdf)) setOpened({ files, tool: files.length > 1 ? mergePdf : undefined });
    else if (files.length === 1 && isPlainText(files[0]!)) setOpened({ files, tool: wordCounter });
    else {
      setError(t.cannotOpen);
      document.getElementById('abrir-archivo')?.scrollIntoView({ block: 'center' });
    }
  }

  useEffect(() => {
    if (opened?.tool) recordVisit(opened.tool.id);
  }, [opened]);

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
    const { files, tool } = opened;
    const file = files[0]!;
    return (
      <div className="wrap tool">
        <button type="button" className="tool-back" onClick={() => setOpened(null)}>
          <ArrowLeft aria-hidden="true" strokeWidth={2.75} />
          <span>{sharedTexts[locale].back}</span>
        </button>
        <h1 ref={heading} tabIndex={-1}>{tool ? tool[locale].name : t.whatToDo}</h1>
        <p className="tool-summary">{tool ? tool[locale].summary : file.name}</p>
        {!tool && (
          <ul className="catalog">
            {pdfTools.map((option) => (
              <li key={option.id}>
                <button type="button" className="card" data-category={option.category} onClick={() => setOpened({ files, tool: option })}>
                  <option.icon aria-hidden="true" strokeWidth={2.5} />
                  <strong>{option[locale].name}</strong>
                  <span>{option[locale].summary}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <Suspense fallback={<p className="notice">{t.opening}</p>}>
          {tool === mergePdf && <MergePdf locale={locale} initialFiles={files} />}
          {tool === splitPdf && <SplitPdf locale={locale} initialFile={file} />}
          {tool === organizePdf && <OrganizePdf locale={locale} initialFile={file} />}
          {tool === wordCounter && <WordCounter locale={locale} initialFile={file} />}
        </Suspense>
      </div>
    );
  }

  return (
    <>
      {dragging && <div className="drop-overlay" aria-hidden="true">{t.drop}</div>}

      <section className="hero">
        <div className="wrap hero-inner">
          <div className="hero-text">
            <h1>{t.heading}</h1>
            <p className="hero-intro">{t.intro}</p>
            <a className="button button-primary hero-action" href={`#${sharedTexts[locale].toolsAnchor}`}>{t.action}</a>
          </div>
          {/* Oculta en móvil, donde el logo ya muestra a Maki; con lazy tampoco se descarga */}
          <img src={mascot} alt="" width="340" height="340" loading="lazy" />
        </div>
      </section>

      <div className="wrap" id={sharedTexts[locale].toolsAnchor}>
        {favorites.length > 0 && (
          <section className="tools-favorites" ref={favoritesBox} aria-labelledby="favorites-title">
            <h2 id="favorites-title">{t.favorites}</h2>
            <ul className="catalog">
              {favorites.map((tool, index) => (
                <ToolCard
                  key={tool.id}
                  tool={tool}
                  locale={locale}
                  favorite
                  onToggle={() => {
                    removed.current = index;
                    toggle(tool);
                  }}
                />
              ))}
            </ul>
          </section>
        )}

        <section className="tools" aria-labelledby="tools-title">
          <h2 id="tools-title">{sharedTexts[locale].tools}</h2>

          <div className="tools-bar">
            <div className="filters" ref={filters} role="group" aria-label={t.filterLabel}>
              {[null, ...categories].map((category) => {
                const count = category
                  ? matches.filter((tool) => tool.category === category).length
                  : matches.length;
                return (
                  <button
                    key={category ?? 'all'}
                    type="button"
                    aria-pressed={filter === category}
                    onClick={() => choose(category)}
                  >
                    {category ? t.categories[category] : t.all} <span>{count}</span>
                  </button>
                );
              })}
            </div>
            <input
              ref={search}
              type="search"
              aria-label={t.searchLabel}
              placeholder={t.search}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && query.trim() && results[0]) location.assign(results[0][locale].path);
              }}
            />
          </div>

          <p className="visually-hidden" role="status">{t.count(results.length)}</p>

          <ul className="catalog">
            {results.map((tool) => (
              <ToolCard
                key={tool.id}
                tool={tool}
                locale={locale}
                favorite={favorites.includes(tool)}
                onToggle={(star) => {
                  pressed.current = { star, top: star.getBoundingClientRect().top };
                  toggle(tool);
                }}
              />
            ))}
          </ul>

          {results.length === 0 && (
            <div className="tools-empty">
              <p>{t.noResults(query.trim(), filter ? t.categories[filter] : undefined)}</p>
              <button type="button" className="button" onClick={showAll}>{t.showAll}</button>
            </div>
          )}

          <div className="tools-open" id="abrir-archivo">
            <div>
              <h3>{t.unsure}</h3>
              <p>{t.unsureHelp}</p>
              {error && <p className="notice-error" role="alert">{error}</p>}
            </div>
            <button type="button" className="button" onClick={() => picker.current?.click()}>{t.openFile}</button>
          </div>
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
      </div>
    </>
  );
}
