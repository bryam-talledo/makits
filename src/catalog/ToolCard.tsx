import { Star } from 'lucide-preact';
import type { Locale } from '../shared/i18n';
import type { Tool } from '../shared/tool';
import { burst } from './burst';
import { texts } from './texts';

interface Props {
  tool: Tool;
  locale: Locale;
  favorite: boolean;
  onToggle: (star: HTMLButtonElement) => void;
}

/** La estrella va junto al enlace, no dentro: un botón dentro de un enlace no es válido. */
export default function ToolCard({ tool, locale, favorite, onToggle }: Props) {
  const t = texts[locale];
  const { path, name, summary } = tool[locale];
  return (
    <li data-card={tool.id} data-touch-only={tool.touchOnly}>
      <a className="card" data-category={tool.category} href={path}>
        <tool.icon />
        <strong>{name}</strong>
        <span>{summary}</span>
      </a>
      <button
        type="button"
        className="star"
        data-favorite={favorite}
        aria-label={favorite ? t.removeFavorite(name) : t.addFavorite(name)}
        onClick={(event) => {
          // Solo al marcar: quitar de favoritos no se celebra.
          if (!favorite) burst(event.currentTarget);
          onToggle(event.currentTarget);
        }}
      >
        <Star aria-hidden="true" strokeWidth={2.5} />
      </button>
    </li>
  );
}
