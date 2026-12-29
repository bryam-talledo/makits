import { useEffect, useRef, useState } from 'preact/compat';
import type { Locale } from '../shared/i18n';
import { MAX_RECENTS, RECENTS } from '../shared/recents';
import { texts as sharedTexts } from '../shared/texts';
import Button from '../shared/ui/Button';
import { useFavorites } from './favorites';
import { texts } from './texts';
import ToolCard from './ToolCard';
import { useReveal } from './useReveal';
import { useToolList } from './useToolList';
import './catalog.css';

export default function Recents({ locale }: { locale: Locale }) {
  const t = texts[locale];
  const shared = sharedTexts[locale];
  const [recents, setRecents] = useToolList(RECENTS);
  const { favorites, toggle } = useFavorites();
  const [cleared, setCleared] = useState(false);
  const link = useRef<HTMLAnchorElement>(null);

  useReveal('.catalog:not(.recents-waiting) li', recents?.map((tool) => tool.id).join() ?? '', '0px');

  // El botón que se pulsó desaparece: el foco pasa a lo que queda.
  useEffect(() => {
    if (cleared) link.current?.focus();
  }, [cleared]);

  return (
    <>
      <p className="visually-hidden" role="status">{cleared ? t.recentsCleared : ''}</p>
      {/* Mientras llega este código, early-recents.js deja a la vista tantas tarjetas vacías como herramientas haya */}
      {!recents && (
        <ul className="catalog recents-waiting" aria-hidden="true" hidden>
          {Array.from({ length: MAX_RECENTS }, (_, index) => <li key={index}><span className="card"><i /><i /><i /></span></li>)}
        </ul>
      )}
      {recents && recents.length > 0 && (
        <>
          <ul className="catalog">
            {recents.map((tool) => (
              <ToolCard key={tool.id} tool={tool} locale={locale} favorite={favorites.includes(tool)} onToggle={() => toggle(tool)} />
            ))}
          </ul>
          <Button
            className="recents-clear"
            onClick={() => {
              setRecents([]);
              setCleared(true);
            }}
          >
            {t.clearRecents}
          </Button>
        </>
      )}
      {recents?.length === 0 && (
        <div className="tools-empty">
          <p>{t.recentsEmpty}</p>
          <a className="button button-primary" ref={link} href={`${shared.home}#${shared.toolsAnchor}`}>{t.action}</a>
        </div>
      )}
    </>
  );
}
