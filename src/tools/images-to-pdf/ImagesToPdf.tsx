import { Info } from 'lucide-preact';
import { useEffect, useState } from 'preact/compat';
import { withoutExtension } from '../../shared/files';
import type { Locale } from '../../shared/i18n';
import ImageBoard from '../../shared/image/ImageBoard';
import { texts as imageTexts } from '../../shared/image/texts';
import { useImages } from '../../shared/image/useImages';
import { discardWorker, imagesToPdf, prepareWorker } from '../../shared/pdf/client';
import JobBar from '../../shared/pdf/JobBar';
import { pageSizes, type PageSize } from '../../shared/pdf/options';
import { texts as pdfTexts } from '../../shared/pdf/texts';
import { useSaved } from '../../shared/storage';
import Checkbox from '../../shared/ui/Checkbox';
import IconButton from '../../shared/ui/IconButton';
import RadioChoices from '../../shared/ui/RadioChoices';
import { prepareImage } from './prepare';
import { texts } from './texts';
import './images-to-pdf.css';

interface Choices {
  size: PageSize;
  margin: boolean;
}

const DEFAULTS: Choices = { size: 'a4', margin: true };

const restore = ({ size, margin }: Partial<Choices>): Choices => ({
  size: pageSizes.find((item) => item === size) ?? DEFAULTS.size,
  margin: margin !== false,
});

export default function ImagesToPdf({ locale, initialFiles }: { locale: Locale; initialFiles?: File[] }) {
  const t = { ...pdfTexts[locale], ...texts[locale] };
  const images = useImages(locale, initialFiles);
  const [choices, setChoices] = useSaved('images-to-pdf', DEFAULTS, restore);
  const { size, margin } = choices;
  const [explained, setExplained] = useState(false);
  const [busy, setBusy] = useState(false);
  const { usable, items, opening } = images;
  const fileName = usable[0] ? `${withoutExtension(usable[0].file.name)}.pdf` : '';

  useEffect(() => {
    prepareWorker();
    return discardWorker;
  }, []);

  async function create(signal: AbortSignal, onProgress: (done: number) => void) {
    const prepared = [];
    for (const [index, { file, turn }] of usable.entries()) {
      prepared.push({ ...(await prepareImage(file)), turn: turn % 360 });
      signal.throwIfAborted();
      onProgress(index + 1);
    }
    return imagesToPdf(prepared, choices, signal);
  }

  return (
    <ImageBoard locale={locale} images={images} busy={busy} sortable rotatable>
      <div className="images-options">
        <fieldset disabled={busy}>
          <legend>{t.page}</legend>
          <RadioChoices name="page" options={pageSizes} value={size} label={(item) => t.sizes[item]} onChange={(item) => setChoices({ ...choices, size: item })} />
          <p className="help">{t.sizeHelp[size]}</p>
          {size !== 'image' && (
            <>
              <div className="margin-choice">
                <Checkbox checked={margin} onChange={(checked) => setChoices({ ...choices, margin: checked })}>{t.margin}</Checkbox>
                <div className="icon-buttons">
                  <IconButton icon={Info} label={t.marginInfo} aria-expanded={explained} aria-controls="margin-help" onClick={() => setExplained(!explained)} />
                </div>
              </div>
              <p className="help" id="margin-help" hidden={!explained}>{t.marginHelp}</p>
            </>
          )}
        </fieldset>
      </div>

      <JobBar
        locale={locale}
        work={create}
        request={[size, margin, ...items.map((item) => `${item.id}:${item.turn % 360}`)].join()}
        steps={usable.length + 1}
        joined={usable.length}
        fileName={fileName}
        label={t.create}
        done={`${t.done}: ${imageTexts[locale].images(usable.length)}`}
        disabled={opening || !usable.length}
        explain={() => t.failed}
        tell={(progress) => (progress < usable.length ? t.adding(progress + 1, usable.length) : t.preparing)}
        hint={usable.length > 0 && <p className="help">{t.finalPages(usable.length)}</p>}
        onBusy={setBusy}
      />
    </ImageBoard>
  );
}
