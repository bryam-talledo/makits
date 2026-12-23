import { CheckCheck, X } from 'lucide-react';
import { useState } from 'react';
import type { Locale } from '../../shared/i18n';
import ExtractBar from '../../shared/pdf/ExtractBar';
import OnePdf, { type OpenedPdf } from '../../shared/pdf/OnePdf';
import PageThumb from '../../shared/pdf/PageThumb';
import { texts as pdfTexts } from '../../shared/pdf/texts';
import RadioChoices from '../../shared/RadioChoices';
import SoftButton from '../../shared/SoftButton';
import { formatPages, pagesOf, parseRanges, toParts, type Mode } from './processor';
import { texts } from './texts';
import './split-pdf.css';

export default function SplitPdf({ locale, initialFile }: { locale: Locale; initialFile?: File }) {
  return (
    <OnePdf locale={locale} initialFile={initialFile}>
      {(pdf) => <Split pdf={pdf} locale={locale} />}
    </OnePdf>
  );
}

function Split({ pdf, locale }: { pdf: OpenedPdf; locale: Locale }) {
  const t = texts[locale];
  const { page: pageLabel } = pdfTexts[locale];
  // Lo escrito es la única fuente: tocar una miniatura también lo cambia.
  const [text, setText] = useState('');
  const [mode, setMode] = useState<Mode>('one');
  const ranges = parseRanges(text, pdf.pages);
  const chosen = pagesOf(ranges ?? []);
  const selected = new Set(chosen);
  const parts = toParts(ranges ?? [], mode, `${pdf.name}-${t.suffix}`, pdf.pages);
  const numbers = Array.from({ length: pdf.pages }, (_, index) => index + 1);

  function toggle(page: number) {
    const next = new Set(selected);
    if (!next.delete(page)) next.add(page);
    setText(formatPages([...next]));
  }

  return (
    <div className="split">
      <div className="split-options">
        <div>
          <label className="label" htmlFor="split-pages">{t.pages}</label>
          <input
            id="split-pages"
            className="field"
            type="text"
            autoComplete="off"
            placeholder={t.example}
            value={text}
            aria-invalid={!ranges}
            aria-describedby="split-help"
            onChange={(event) => setText(event.target.value)}
          />
          <p id="split-help" className={ranges ? 'help' : 'help notice-error'}>{ranges ? t.help : t.invalid(pdf.pages)}</p>
        </div>
        <fieldset>
          <legend>{t.result}</legend>
          <RadioChoices
            name="split-mode"
            options={Object.keys(t.modes) as Mode[]}
            value={mode}
            label={(key) => t.modes[key]}
            onChange={setMode}
          />
        </fieldset>
      </div>

      <div className="split-head">
        <p role="status">{chosen.length ? t.selected(chosen.length) : t.choose}</p>
        <SoftButton
          icon={chosen.length === pdf.pages ? X : CheckCheck}
          onClick={() => setText(chosen.length === pdf.pages ? '' : formatPages(numbers))}
        >
          {chosen.length === pdf.pages ? t.none : t.all}
        </SoftButton>
      </div>
      <ul className="pdf-pages">
        {numbers.map((page) => (
          <li key={page}>
            <button type="button" className="split-page" aria-pressed={selected.has(page)} onClick={() => toggle(page)}>
              <PageThumb preview={pdf.preview} index={page - 1} />
              {pageLabel(page)}
            </button>
          </li>
        ))}
      </ul>

      <ExtractBar
        locale={locale}
        file={pdf.file}
        parts={parts}
        fileName={parts.length > 1 ? `${pdf.name}-${t.suffix}.zip` : (parts[0]?.name ?? '')}
        label={t.separate(parts.length)}
        done={t.done(parts.length)}
        disabled={!parts.length}
      />
    </div>
  );
}
