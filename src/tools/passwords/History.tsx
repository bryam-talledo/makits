import { Check, Copy, Eye, EyeOff, X } from 'lucide-preact';
import { useState } from 'preact/compat';
import { useCopy } from '../../shared/copy';
import { formatDate } from '../../shared/format';
import type { Locale } from '../../shared/i18n';
import { texts as sharedTexts } from '../../shared/texts';
import Checkbox from '../../shared/ui/Checkbox';
import { useDragToReorder } from '../../shared/reorder';
import ConfirmButton from '../../shared/ui/ConfirmButton';
import IconButton from '../../shared/ui/IconButton';
import { noTranslate } from '../../shared/ui/no-translate';
import { CopyNotice } from '../../shared/ui/Notices';
import type { SavedHistory } from './saved-history';
import { texts } from './texts';

export default function History({
  locale,
  history: { enabled, items },
  onChange,
}: {
  locale: Locale;
  history: SavedHistory;
  onChange: (history: SavedHistory) => void;
}) {
  const t = texts[locale];
  /** Van ocultas: alguien puede estar mirando la pantalla. */
  const [visible, setVisible] = useState<string | null>(null);
  const { copied, failed, copy } = useCopy();
  // Aquí no se ordena: de la lista solo se usa que la fila quitada se vaya y las demás cierren el hueco.
  const rows = useDragToReorder<HTMLUListElement>(true, () => {});

  return (
    <section className="password-history" aria-labelledby="password-history">
      <h2 id="password-history">{t.history}</h2>
      <Checkbox
        checked={enabled}
        aria-describedby="password-history-help"
        onChange={(checked) => onChange({ enabled: checked, items: [] })}
      >
        {t.keepHistory}
      </Checkbox>
      <p className="help" id="password-history-help">{t.historyHelp}</p>

      {enabled && items.length === 0 && <p className="notice">{t.historyEmpty}</p>}
      {items.length > 0 && (
        <>
          <ul ref={rows.list}>
            {items.map(({ password, time }, index) => {
              const shown = visible === password;
              return (
                <li key={password}>
                  <div>
                    <p {...noTranslate}>{shown ? password : '•'.repeat(12)}</p>
                    <span>{formatDate(locale, time)}</span>
                  </div>
                  <div className="icon-buttons">
                    <IconButton icon={shown ? EyeOff : Eye} label={shown ? t.hide : t.show} onClick={() => setVisible(shown ? null : password)} />
                    <IconButton icon={copied === password ? Check : Copy} label={t.copyItem} onClick={() => copy(password, password)} />
                    <IconButton
                      icon={X}
                      label={t.removeItem}
                      onClick={() => rows.leave(index, () => onChange({ enabled, items: items.filter((item) => item.password !== password) }))}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
          <CopyNotice done={copied && t.copiedStatus} error={failed && sharedTexts[locale].copyFailed} />
          <ConfirmButton label={t.clearHistory} confirm={t.confirmClear} onConfirm={() => onChange({ enabled, items: [] })} />
        </>
      )}
    </section>
  );
}
