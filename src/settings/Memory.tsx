import { useEffect, useState } from 'preact/compat';
import { formatSize } from '../shared/format';
import type { Locale } from '../shared/i18n';
import { forgetAll, usage } from '../shared/storage';
import ConfirmButton from '../shared/ui/ConfirmButton';
import { texts } from './texts';

const groups = ['options', 'history', 'favorites', 'recents', 'theme'] as const;
type Group = (typeof groups)[number];

/** Lo que no está aquí son las opciones de alguna herramienta. */
const groupOf: Record<string, Group> = {
  theme: 'theme',
  language: 'theme',
  favorites: 'favorites',
  recents: 'recents',
  'password-history': 'history',
};

function measure() {
  const sizes: Record<Group, number> = { options: 0, history: 0, favorites: 0, recents: 0, theme: 0 };
  for (const [key, bytes] of Object.entries(usage())) sizes[groupOf[key] ?? 'options'] += bytes;
  return sizes;
}

export default function Memory({ locale }: { locale: Locale }) {
  const t = texts[locale];
  const [sizes, setSizes] = useState<Record<Group, number> | null>(null);
  const [cleared, setCleared] = useState(false);

  useEffect(() => {
    const refresh = () => setSizes(measure());
    refresh();
    // El modo se puede cambiar en esta misma página, y el resto en otra pestaña.
    document.addEventListener('theme-applied', refresh);
    window.addEventListener('storage', refresh);
    window.addEventListener('pageshow', refresh);
    return () => {
      document.removeEventListener('theme-applied', refresh);
      window.removeEventListener('storage', refresh);
      window.removeEventListener('pageshow', refresh);
    };
  }, []);

  const total = sizes ? groups.reduce((sum, group) => sum + sizes[group], 0) : 0;

  return (
    <>
      <p className="memory-total">
        <strong>{sizes ? formatSize(locale, total) : '…'}</strong> {t.available}
      </p>
      {sizes && total > 0 && (
        <div className="memory-bar" aria-hidden="true">
          {groups.map((group) => sizes[group] > 0 && <span key={group} data-group={group} style={{ flexGrow: sizes[group] }} />)}
        </div>
      )}
      <ul className="memory-list">
        {groups.map((group) => (
          <li key={group}>
            <i data-group={group} aria-hidden="true" />
            <span>{t.stored[group]}</span>
            <span>{sizes && (sizes[group] ? formatSize(locale, sizes[group]) : t.nothing)}</span>
          </li>
        ))}
      </ul>
      <p>{t.never}</p>
      <ConfirmButton
        label={t.clear}
        confirm={t.confirm}
        disabled={total === 0}
        onConfirm={() => {
          forgetAll();
          // Sin elección guardada, el modo vuelve a ser el del sistema.
          document.dispatchEvent(new CustomEvent('theme-chosen', { detail: 'system' }));
          setCleared(true);
        }}
      />
      <p className="notice" role="status">{cleared && total === 0 ? t.cleared : ''}</p>
    </>
  );
}
