import { useEffect, useState } from 'react';
import { withoutExtension } from '../../shared/files';
import type { Locale } from '../../shared/i18n';
import ImageBoard from '../../shared/image/ImageBoard';
import { texts as imageTexts } from '../../shared/image/texts';
import { useImages } from '../../shared/image/useImages';
import { ErrorNotice } from '../../shared/Notices';
import { discardWorker, imagesToPdf, prepareWorker } from '../../shared/pdf/client';
import { pageSizes, type PageSize } from '../../shared/pdf/options';
import Downloaded from '../../shared/pdf/Downloaded';
import { texts as pdfTexts } from '../../shared/pdf/texts';
import { useJob } from '../../shared/pdf/useJob';
import RadioChoices from '../../shared/RadioChoices';
import { useSaved } from '../../shared/storage';
import ResultActions from '../../shared/ResultActions';
import { toFiles } from '../../shared/result-files';
import { prepareImage } from './prepare';
import { texts } from './texts';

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
  const { progress, result, downloaded, make, download, cancel, discard } = useJob();
  const [error, setError] = useState('');
  const busy = progress !== null;
  const { usable, items, opening } = images;
  const fileName = usable[0] ? `${withoutExtension(usable[0].file.name)}.pdf` : '';

  useEffect(() => {
    prepareWorker();
    return discardWorker;
  }, []);

  // Cualquier cambio deja obsoleto el PDF ya creado.
  useEffect(() => {
    discard();
    setError('');
  }, [items, size, margin]);

  /** Null si se canceló o falló. */
  async function create(): Promise<Blob | null> {
    setError('');
    try {
      return await make(async (signal, onProgress) => {
        const prepared = [];
        for (const [index, { file }] of usable.entries()) {
          prepared.push(await prepareImage(file));
          signal.throwIfAborted();
          onProgress(index + 1);
        }
        return imagesToPdf(prepared, choices, signal);
      });
    } catch {
      setError(t.failed);
      return null;
    }
  }

  async function createAndDownload() {
    const blob = await create();
    if (blob) download(blob, fileName);
  }

  async function getFiles() {
    const blob = await create();
    return blob && toFiles(blob, fileName);
  }

  return (
    <ImageBoard locale={locale} images={images} busy={busy} sortable>
      <div className="images-options">
        <fieldset disabled={busy}>
          <legend>{t.page}</legend>
          <RadioChoices name="page" options={pageSizes} value={size} label={(item) => t.sizes[item]} onChange={(item) => setChoices({ ...choices, size: item })} />
          <p className="help">{t.sizeHelp[size]}</p>
          {size !== 'image' && (
            <label className="check">
              <input type="checkbox" autoComplete="off" checked={margin} onChange={(event) => setChoices({ ...choices, margin: event.target.checked })} />
              {t.margin}
            </label>
          )}
        </fieldset>
      </div>

      <div className="action-bar">
        <div className="actions">
          {busy ? (
            <button type="button" className="button" onClick={cancel}>{t.cancel}</button>
          ) : (
            <button type="button" className="button button-primary" disabled={opening || !usable.length} onClick={() => void createAndDownload()}>{t.create}</button>
          )}
        </div>
        <ResultActions locale={locale} getFiles={getFiles} hidden={opening || !usable.length || busy} />
        {busy ? (
          <p className="notice" role="status">
            {progress < usable.length ? t.adding(progress + 1, usable.length) : t.preparing}
            <progress max={usable.length + 1} value={progress} />
          </p>
        ) : (
          !result && usable.length > 0 && <p className="help">{t.finalPages(usable.length)}</p>
        )}
        {result && <Downloaded locale={locale} result={result} fileName={fileName} done={`${t.done}: ${imageTexts[locale].images(usable.length)}`} again={downloaded} />}
        <ErrorNotice>{error}</ErrorNotice>
      </div>
    </ImageBoard>
  );
}
