import { useEffect, useRef, useState } from 'preact/compat';
import { withoutExtension } from '../../shared/files';
import type { Locale } from '../../shared/i18n';
import { cleanImage } from '../../shared/image/clean';
import ImageBoard from '../../shared/image/ImageBoard';
import { asFiles, saveAll } from '../../shared/image/save';
import { useImages, type ImageItem } from '../../shared/image/useImages';
import ResultActions from '../../shared/ResultActions';
import Button from '../../shared/ui/Button';
import { noTranslate } from '../../shared/ui/no-translate';
import { hiddenData, type HiddenData } from './processor';
import { texts } from './texts';
import './clean-photos.css';

/** La foto limpia y lo que llevaba. Null si no es de un formato que se sepa limpiar. */
type Result = { blob: Blob; hidden: HiddenData | null } | null;

export default function CleanPhotos({ locale, initialFiles }: { locale: Locale; initialFiles?: File[] }) {
  const t = texts[locale];
  const images = useImages(locale, initialFiles);
  const [results, setResults] = useState<ReadonlyMap<number, Result>>(new Map());
  const started = useRef(new Set<number>());

  useEffect(() => {
    for (const { id, file } of images.usable) {
      if (started.current.has(id)) continue;
      started.current.add(id);
      void file.arrayBuffer().then((buffer) => cleanImage(new Uint8Array(buffer)), () => null).then((clean) => {
        const result = clean && { blob: new Blob([clean.bytes], { type: clean.type }), hidden: hiddenData(clean) };
        setResults((current) => new Map(current).set(id, result));
      });
    }
  }, [images.items]);

  const ready = images.usable.flatMap((item) => {
    const result = results.get(item.id);
    return result ? [{ item, ...result }] : [];
  });
  const reading = images.opening || images.usable.some(({ id }) => !results.has(id));

  function detail({ id }: ImageItem) {
    const result = results.get(id);
    if (result === undefined) return null;
    if (!result) return <span className="images-problem">{t.unsupported}</span>;
    const { hidden } = result;
    if (!hidden) return <span>{t.nothing}</span>;
    const rows = [
      [t.place, hidden.place?.map((degrees) => degrees.toFixed(4)).join(', ')],
      [t.date, hidden.date],
      [t.camera, hidden.camera],
      [t.program, hidden.program],
      [t.author, hidden.author],
    ].filter(([, value]) => value);
    return (
      <div className="hidden-data">
        {rows.length > 0 && (
          <dl>
            {rows.map(([label, value]) => (
              <div key={label}><dt>{label}</dt><dd {...noTranslate}>{value}</dd></div>
            ))}
          </dl>
        )}
        {hidden.others && <p>{rows.length ? t.others : t.onlyOthers}</p>}
      </div>
    );
  }

  const named = ready.map(({ item: { file }, blob }) => {
    const extension = file.name.match(/.(\.[^.]*)$/)?.[1] ?? '';
    return { name: `${withoutExtension(file.name)}-${t.suffix}${extension}`, blob };
  });

  return (
    <ImageBoard locale={locale} images={images} detail={detail}>
      <div className="action-bar">
        <div className="actions">
          <Button primary disabled={reading || !ready.length} onClick={() => void saveAll(named, t.zipName)}>
            {t.download}
          </Button>
        </div>
        <ResultActions locale={locale} getFiles={() => asFiles(named)} disabled={reading || !ready.length} />
        <p className="help">{t.help}</p>
      </div>
    </ImageBoard>
  );
}
