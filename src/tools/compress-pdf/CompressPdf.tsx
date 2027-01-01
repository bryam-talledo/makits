import LevelChoices from '../../shared/compression/LevelChoices';
import { strengths, type Strength } from '../../shared/compression/levels';
import WeightChange from '../../shared/compression/WeightChange';
import { downloadBlob } from '../../shared/files';
import type { Locale } from '../../shared/i18n';
import OnePdf, { type OpenedPdf } from '../../shared/pdf/OnePdf';
import { toFiles } from '../../shared/result-files';
import ResultActions from '../../shared/ResultActions';
import { oneOf, useSaved } from '../../shared/storage';
import Button from '../../shared/ui/Button';
import DownloadButton, { useArrived } from '../../shared/ui/DownloadButton';
import { ErrorNotice } from '../../shared/ui/Notices';
import { texts } from './texts';
import { useLevels } from './useLevels';
import './compress-pdf.css';

interface Options {
  strength: Strength;
}

const DEFAULTS: Options = { strength: 'medium' };
const restore = ({ strength }: Partial<Options>): Options => ({ strength: oneOf(strengths, strength, DEFAULTS.strength) });

export default function CompressPdf({ locale, initialFile }: { locale: Locale; initialFile?: File }) {
  return (
    <OnePdf locale={locale} initialFile={initialFile} inPlace showsPages={false}>
      {(pdf) => <Compress pdf={pdf} locale={locale} />}
    </OnePdf>
  );
}

function Compress({ pdf: { file, name }, locale }: { pdf: OpenedPdf; locale: Locale }) {
  const t = texts[locale];
  const [{ strength }, setOptions] = useSaved<Options>('compress-pdf', DEFAULTS, restore);
  const { levels, current, progress, retry } = useLevels(file, strength);

  const level = levels[strength];
  const result = level instanceof Blob ? level : null;
  const others = Object.values(levels).some((item) => item instanceof Blob);
  const fileName = `${name}-${t.suffix}.pdf`;

  const [arrived, arrive] = useArrived();

  /** Lo que quedaría: si no merece la pena, el original. */
  function weightOf(item: Strength) {
    const known = levels[item];
    return known instanceof Blob ? known.size : known === 'tight' ? file.size : undefined;
  }

  return (
    <div className="compress-pdf">
      <WeightChange locale={locale} before={file.size} after={weightOf(strength)} progress={progress} unknown={level === 'failed'} />
      <LevelChoices
        locale={locale}
        value={strength}
        help={t.help}
        before={file.size}
        weights={{ light: weightOf('light'), medium: weightOf('medium'), strong: weightOf('strong') }}
        calculating={current}
        onChange={(item) => setOptions({ strength: item })}
      />
      <p className="help">{t.onlyImages}</p>

      <div className="action-bar">
        <div className="actions">
          {level === 'failed' ? (
            <Button primary onClick={retry}>{t.retry}</Button>
          ) : (
            <DownloadButton arrived={arrived} disabled={!result} onClick={() => { downloadBlob(result!, fileName); arrive(); }}>{t.download}</DownloadButton>
          )}
        </div>
        <ResultActions locale={locale} getFiles={() => toFiles(result!, fileName)} disabled={!result} hidden={level === 'tight' || level === 'failed'} />
        {level === 'tight' && <p className="notice" role="status">{t.tight} {others ? t.tryOther : !current && t.keep}</p>}
        <ErrorNotice>{level === 'failed' && t.failed}</ErrorNotice>
      </div>
    </div>
  );
}
