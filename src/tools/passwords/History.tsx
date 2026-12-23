import { Check, Copy, Eye, EyeOff, X } from 'lucide-react';
import { useState } from 'react';
import ConfirmButton from '../../shared/ConfirmButton';
import { useCopy } from '../../shared/copy';
import { formatDate } from '../../shared/format';
import type { Locale } from '../../shared/i18n';
import { texts as sharedTexts } from '../../shared/texts';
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

  return (
    <section className="password-history" aria-labelledby="password-history">
      <h2 id="password-history">{t.history}</h2>
      <label className="check">
        <input
          type="checkbox"
          autoComplete="off"
          checked={enabled}
          aria-describedby="password-history-help"
          onChange={(event) => onChange({ enabled: event.target.checked, items: [] })}
        />
        {t.keepHistory}
      </label>
      <p className="help" id="password-history-help">{t.historyHelp}</p>

      {enabled && items.length === 0 && <p className="notice">{t.historyEmpty}</p>}
      {items.length > 0 && (
        <>
          <ul>
            {items.map(({ password, time }) => {
              const shown = visible === password;
              return (
                <li key={password}>
                  <div>
                    <p translate="no">{shown ? password : '•'.repeat(12)}</p>
                    <span>{formatDate(locale, time)}</span>
                  </div>
                  <div className="icon-buttons">
                    <button type="button" aria-label={shown ? t.hide : t.show} onClick={() => setVisible(shown ? null : password)}>
                      {shown ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                    </button>
                    <button type="button" aria-label={t.copyItem} onClick={() => copy(password, password)}>
                      {copied === password ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
                    </button>
                    <button
                      type="button"
                      aria-label={t.removeItem}
                      onClick={() => onChange({ enabled, items: items.filter((item) => item.password !== password) })}
                    >
                      <X aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="visually-hidden" role="status">{copied ? t.copiedStatus : ''}</p>
          {failed && <p className="notice notice-error" role="alert">{sharedTexts[locale].copyFailed}</p>}
          <ConfirmButton label={t.clearHistory} confirm={t.confirmClear} onConfirm={() => onChange({ enabled, items: [] })} />
        </>
      )}
    </section>
  );
}
