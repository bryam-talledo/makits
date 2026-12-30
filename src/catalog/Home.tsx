import { useEffect, useLayoutEffect, useRef, useState } from 'preact/compat';
import { continueWith } from '../shared/continue';
import { isImage, isMarkdown, isPdf, isPlainText } from '../shared/files';
import type { Locale } from '../shared/i18n';
import { withoutAccents } from '../shared/plain-text';
import { texts as sharedTexts } from '../shared/texts';
import { categories, type Category, type Tool } from '../shared/tool';
import Button from '../shared/ui/Button';
import FilePicker from '../shared/ui/FilePicker';
import { usePaste } from '../shared/usePaste';
import { mergePdf } from '../tools/merge-pdf/tool';
import { wordCounter } from '../tools/word-counter/tool';
import { useFavorites } from './favorites';
import { useCurrentSection } from './useCurrentSection';
import { useReveal } from './useReveal';
import { texts } from './texts';
import ToolCard from './ToolCard';
import ToTop from './ToTop';
import { searchTools } from './tools';
import { usePageDrop } from './usePageDrop';
import './catalog.css';

/** Las secciones del listado completo. Datos tiene muy pocas herramientas y va junto con Utilidades. */
const groups: Category[][] = [['text'], ['data', 'utilities'], ['images'], ['pdf']];

export default function Home({ mascot, locale }: { mascot: string; locale: Locale }) {
  const t = texts[locale];
  /** Sin tildes, para que la dirección se lea bien. Al abrirla se admite de las dos formas. */
  const slug = (text: string) => withoutAccents(text.toLowerCase());
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Category | null>(null);
  const [error, setError] = useState('');
  const picker = useRef<HTMLInputElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const filters = useRef<HTMLDivElement>(null);
  const { favorites, loaded, toggle } = useFavorites();
  const favoritesBox = useRef<HTMLElement>(null);
  /** Aquí los pone early-favorites.js mientras llega este código. */
  const favoritesSpot = useRef<HTMLDivElement>(null);
  /** La estrella recién pulsada en el listado y su altura en pantalla. */
  const pressed = useRef<{ star: HTMLElement; top: number } | null>(null);
  /** El lugar de la estrella recién quitada en la sección de favoritos. */
  const removed = useRef<number | null>(null);
  const matches = searchTools(query, locale);
  const results = filter ? matches.filter((tool) => tool.category === filter) : matches;
  // Al filtrar o buscar, lo encontrado va en una sola lista.
  const grouped = !filter && !query.trim();
  const list = `${grouped} ${results.map((tool) => tool.id).join()}`;
  useReveal('.tools .catalog li', list);
  useReveal('.tools > h2, .tool-group h3', list);

  // Favoritos está encima del listado: al crecer o encogerse no debe mover lo que se está mirando.
  useLayoutEffect(() => {
    if (!pressed.current) return;
    const { star, top } = pressed.current;
    pressed.current = null;
    window.scrollBy({ top: star.getBoundingClientRect().top - top, behavior: 'instant' });
  }, [favorites.length]);
  // Ya están los de verdad: el hueco vuelve a medir lo que mida la sección.
  useLayoutEffect(() => {
    if (!loaded) return;
    favoritesSpot.current!.style.minHeight = '';
    favoritesSpot.current!.dataset.loaded = 'true';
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
    const type = new URLSearchParams(location.search).get(t.filterParam) ?? '';
    setFilter(categories.find((category) => slug(t.categories[category]) === slug(type)) ?? null);
  }, []);

  // Con el listado completo, los filtros van marcando la sección por la que se va al bajar.
  const current = useCurrentSection('.tool-group', String(grouped));
  const section = grouped ? groups.find((group) => group[0] === current) : undefined;
  const isMarked = (category: Category | null) => (section && category ? section.includes(category) : !section && filter === category);

  // En móvil los filtros se deslizan: el marcado siempre queda a la vista.
  useEffect(() => {
    const row = filters.current;
    const marked = row?.querySelector<HTMLElement>('[data-marked="true"]');
    if (row && marked) row.scrollLeft = marked.offsetLeft - (row.clientWidth - marked.offsetWidth) / 2;
  }, [filter, section]);

  function choose(category: Category | null) {
    // Con los filtros ya pegados arriba, lo filtrado se ve desde su principio y no desde la mitad.
    const list = filters.current!.closest('section')!;
    if (list.getBoundingClientRect().top < 0) list.scrollIntoView();
    setFilter(category);
    const url = new URL(location.href);
    if (category) url.searchParams.set(t.filterParam, slug(t.categories[category]));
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
    if (files.every(isPdf)) continueWith(files, files.length > 1 ? mergePdf : undefined);
    else if (files.length === 1 && isMarkdown(files[0]!)) continueWith(files);
    else if (files.length === 1 && isPlainText(files[0]!)) continueWith(files, wordCounter);
    else if (files.every(isImage)) continueWith(files);
    else {
      setError(t.cannotOpen);
      document.getElementById('abrir-archivo')?.scrollIntoView({ block: 'center' });
    }
  }

  const card = (tool: Tool) => (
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
  );

  // Con un archivo abierto, la portada espera fuera de la página.
  const isShown = () => search.current!.isConnected;
  const dragging = usePageDrop(isShown, open);
  usePaste(isShown, open);

  return (
    <>
      {dragging && <div className="drop-overlay" aria-hidden="true">{t.drop}</div>}

      <section className="hero">
        <div className="wrap hero-inner">
          {/* Bolitas de los colores de Maki: cada una sigue el desplazamiento a su paso y da profundidad */}
          <span className="hero-bit" aria-hidden="true" />
          <span className="hero-bit" aria-hidden="true" />
          <span className="hero-bit" aria-hidden="true" />
          <div className="hero-text">
            <h1>{t.heading.slice(0, -t.accent.length)}<em>{t.accent}</em></h1>
            <p className="hero-intro">{t.intro}</p>
            <a className="button button-primary hero-action" href={`#${sharedTexts[locale].toolsAnchor}`}>{t.action}</a>
          </div>
          {/* Oculta en móvil, donde el logo ya muestra a Maki; con lazy tampoco se descarga */}
          <img src={mascot} alt="" width="340" height="340" loading="lazy" />
        </div>
      </section>

      {/* Repite lo que ya dice el pie: es un adorno y los lectores de pantalla se lo saltan */}
      <div className="tape" aria-hidden="true">
        <p>
          {[0, 1, 2, 3].map((copy) => t.tape.map((words) => <span key={`${copy} ${words}`}>{words}</span>))}
        </p>
      </div>

      <div className="wrap" id={sharedTexts[locale].toolsAnchor}>
        <div className="favorites-spot" data-title={t.favorites} ref={favoritesSpot}>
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
        </div>

        <section className="tools" aria-labelledby="tools-title">
          <h2 id="tools-title" className="accent"><span>{sharedTexts[locale].tools}</span></h2>

          <div className="tools-bar">
            <input
              ref={search}
              type="search"
              aria-label={t.searchLabel}
              placeholder={t.search}
              value={query}
              onChange={(event) => setQuery(event.currentTarget.value)}
              onKeyDown={(event) => {
                // Al escribir en japonés o chino, el primer Enter solo confirma la palabra.
                if (event.key === 'Enter' && !event.isComposing && query.trim() && results[0]) location.assign(results[0][locale].path);
              }}
            />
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
                    aria-current={section && isMarked(category) ? 'location' : undefined}
                    data-marked={isMarked(category)}
                    onClick={() => choose(category)}
                  >
                    {category ? t.categories[category] : t.all} <span>{count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <p className="visually-hidden" role="status">{t.count(results.length)}</p>

          {grouped ? (
            groups.map((group) => (
              <div className="tool-group" data-group={group[0]} key={group[0]}>
                <h3><span>{group.length > 1 ? t.dataAndUtilities : t.categories[group[0]!]}</span></h3>
                <ul className="catalog">{results.filter((tool) => group.includes(tool.category)).map(card)}</ul>
              </div>
            ))
          ) : (
            <ul className="catalog">{results.map(card)}</ul>
          )}

          {results.length === 0 && (
            <div className="tools-empty">
              <p>{t.noResults(query.trim(), filter ? t.categories[filter] : undefined)}</p>
              <Button onClick={showAll}>{t.showAll}</Button>
            </div>
          )}

          <div className="tools-open" id="abrir-archivo">
            <div>
              <h3>{t.unsure}</h3>
              <p>{t.unsureHelp} <span className="only-mouse">{t.unsureMouse}</span></p>
              {error && <p className="notice-error" role="alert">{error}</p>}
            </div>
            <Button onClick={() => picker.current?.click()}>{t.openFile}</Button>
          </div>
          <FilePicker ref={picker} accept=".pdf,.txt,.md,.markdown,.heic,.heif,application/pdf,text/plain,text/markdown,image/*" multiple onFiles={open} />
        </section>
      </div>

      <ToTop label={t.toTop} />
    </>
  );
}
