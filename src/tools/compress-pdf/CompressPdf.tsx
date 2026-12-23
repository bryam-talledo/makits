import { useState } from 'react';
import { formatBytes, formatPercent } from '../../shared/format';
import type { Locale } from '../../shared/i18n';
import { compressFile } from '../../shared/pdf/client';
import { strengths, type Strength } from '../../shared/pdf/options';
import JobBar from '../../shared/pdf/JobBar';
import OnePdf, { type OpenedPdf } from '../../shared/pdf/OnePdf';
import RadioChoices from '../../shared/RadioChoices';
import { useSaved } from '../../shared/storage';
import { isWorthIt } from './processor';
import { texts } from './texts';
import './compress-pdf.css';

interface Options {
  strength: Strength;
}

const DEFAULTS: Options = { strength: 'medium' };
const restore = ({ strength }: Partial<Options>): Options => ({ strength: strengths.find((item) => item === strength) ?? DEFAULTS.strength });

class NotSmaller extends Error {}

export default function CompressPdf({ locale, initialFile }: { locale: Locale; initialFile?: File }) {
  return (
    <OnePdf locale={locale} initialFile={initialFile} inPlace>
      {(pdf) => <Compress pdf={pdf} locale={locale} />}
    </OnePdf>
  );
}

function Compress({ pdf: { file, name }, locale }: { pdf: OpenedPdf; locale: Locale }) {
  const t = texts[locale];
  const [{ strength }, setOptions] = useSaved<Options>('compress-pdf', DEFAULTS, restore);
  const [busy, setBusy] = useState(false);

  return (
    <div className="compress-pdf">
      <fieldset disabled={busy}>
        <legend>{t.strength}</legend>
        <RadioChoices name="strength" options={strengths} value={strength} label={(item) => t.strengths[item]} onChange={(item) => setOptions({ strength: item })} />
      </fieldset>
      <p className="help">{t.help[strength]}</p>
      <p className="help">{t.weight(formatBytes(locale, file.size))}</p>

      <JobBar
        locale={locale}
        request={strength}
        work={async (signal, onProgress) => {
          const result = await compressFile(file, strength, signal, onProgress);
          if (!isWorthIt(file.size, result.size)) throw new NotSmaller();
          return result;
        }}
        fileName={`${name}-${t.suffix}.pdf`}
        label={t.action}
        done={(result) => t.done(formatPercent(locale, 1 - result.size / file.size))}
        explain={(error) => (error instanceof NotSmaller ? t.notSmaller : undefined)}
        onBusy={setBusy}
      />
    </div>
  );
}
