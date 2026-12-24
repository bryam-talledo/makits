import { useEffect, useRef, useState } from 'react';
import { withoutExtension } from '../../shared/files';
import { formatBytes, formatPercent } from '../../shared/format';
import type { Locale } from '../../shared/i18n';
import ImageBoard from '../../shared/image/ImageBoard';
import { asFiles, saveAll } from '../../shared/image/save';
import { useImages, type ImageItem } from '../../shared/image/useImages';
import RadioChoices from '../../shared/RadioChoices';
import { useSaved } from '../../shared/storage';
import ResultActions from '../../shared/ResultActions';
import { canWriteWebp, compress, type Compressed } from './compress';
import { DEFAULTS, EXTENSIONS, formats, isBetween, MIN_QUALITY, modes, restoreOptions, SIDE, sizes, targetType, WEIGHT, type Options } from './processor';
import { texts } from './texts';
import './compress-images.css';

/** `made` es null si no cupo en el peso pedido. */
interface Result {
  options: string;
  made: Compressed | null;
}

export default function CompressImages({ locale, initialFiles }: { locale: Locale; initialFiles?: File[] }) {
  const t = texts[locale];
  const images = useImages(locale, initialFiles);
  const [saved, setOptions] = useSaved<Options>('compress-images', DEFAULTS, restoreOptions);
  /** Null mientras se comprueba. */
  const [webp, setWebp] = useState<boolean | null>(null);
  const [results, setResults] = useState<ReadonlyMap<number, Result>>(new Map());
  const latest = useRef(results);
  latest.current = results;

  const options = saved.format === 'webp' && webp === false ? { ...saved, format: DEFAULTS.format } : saved;
  const { format, size, side, mode, quality, weight } = options;
  const change = (changes: Partial<Options>) => setOptions({ ...options, ...changes });
  const validSide = size !== 'other' || isBetween(side, SIDE);
  const validWeight = mode !== 'weight' || isBetween(weight, WEIGHT);
  const valid = validSide && validWeight;
  const key = JSON.stringify(options);

  useEffect(() => void canWriteWebp().then(setWebp), []);

  // De una en una y con lo último elegido: cambiar algo deja a medias lo anterior.
  useEffect(() => {
    if (!valid || webp === null) return;
    let stopped = false;
    const timer = setTimeout(async () => {
      for (const { id, file } of images.usable) {
        if (latest.current.get(id)?.options === key) continue;
        const made = await compress(file, options, webp).catch(() => null);
        if (stopped) return;
        setResults((current) => new Map(current).set(id, { options: key, made }));
      }
    }, 250);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [images.items, key, valid, webp]);

  const current = (id: number) => {
    const result = results.get(id);
    return valid && result?.options === key ? result : undefined;
  };
  const working = valid && (images.opening || images.usable.some(({ id }) => !current(id)));
  const ready = images.usable.flatMap(({ id, file }) => {
    const made = current(id)?.made;
    return made ? [{ file, made }] : [];
  });
  const before = ready.reduce((total, { file }) => total + file.size, 0);
  const after = ready.reduce((total, { made }) => total + made.blob.size, 0);
  // Con «el mismo formato», un PNG no tiene calidad que elegir.
  const onlyPng = images.usable.length > 0 && images.usable.every(({ file }) => targetType(format, file.type, webp === true) === 'image/png');

  /** « (−59 %)», o nada si pesa casi lo mismo. */
  const difference = (from: number, to: number) =>
    Math.abs(1 - to / from) < 0.005 ? '' : ` (${to > from ? '+' : '−'}${formatPercent(locale, Math.abs(1 - to / from))})`;

  function detail({ id, file }: ImageItem) {
    const result = current(id);
    if (!valid) return null;
    if (!result) return <span>{t.working}</span>;
    if (!result.made) return <span className="images-problem">{mode === 'weight' ? t.tooHeavy : t.failed}</span>;
    const { blob, width, height, type } = result.made;
    return (
      <span className="compress-result">
        <strong>{formatBytes(locale, blob.size)}{difference(file.size, blob.size)}</strong>, {width} × {height} px, {EXTENSIONS[type].toUpperCase()}
      </span>
    );
  }

  const named = ready.map(({ file, made }) => ({ name: `${withoutExtension(file.name)}-${t.suffix}.${EXTENSIONS[made.type]}`, blob: made.blob }));

  const number = (id: string, label: string, value: string, isValid: boolean, [min, max]: readonly [number, number], onChange: (value: string) => void) => (
    <div className="compress-number">
      <label className="label" htmlFor={id}>{label}</label>
      <input
        id={id}
        className="field"
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={value}
        aria-invalid={!isValid}
        aria-describedby={isValid ? undefined : `${id}-error`}
        onChange={(event) => onChange(event.target.value)}
      />
      {!isValid && <p id={`${id}-error`} className="help notice-error">{t.between(min, max)}</p>}
    </div>
  );

  return (
    <ImageBoard locale={locale} images={images} detail={detail}>
      <div className="images-options">
        <fieldset>
          <legend>{t.format}</legend>
          <RadioChoices
            name="format"
            options={webp === false ? formats.filter((item) => item !== 'webp') : formats}
            value={format}
            label={(item) => t.formats[item]}
            onChange={(item) => change({ format: item })}
          />
        </fieldset>

        <fieldset>
          <legend>{t.size}</legend>
          <RadioChoices name="size" options={sizes} value={size} label={(item) => t.sizes[item]} onChange={(item) => change({ size: item })} />
          <p className="help">{t.sizeHelp}</p>
          {size === 'other' && number('compress-side', t.side, side, validSide, SIDE, (value) => change({ side: value }))}
        </fieldset>

        <fieldset>
          <legend>{t.mode}</legend>
          <RadioChoices name="mode" options={modes} value={mode} label={(item) => t.modes[item]} onChange={(item) => change({ mode: item })} />
          {mode === 'weight' ? (
            number('compress-weight', t.weight, weight, validWeight, WEIGHT, (value) => change({ weight: value }))
          ) : onlyPng ? (
            <p className="help">{t.pngHelp}</p>
          ) : (
            <div className="compress-number">
              <label className="label" htmlFor="compress-quality">{t.quality}: <output htmlFor="compress-quality">{quality}</output></label>
              <input
                id="compress-quality"
                type="range"
                autoComplete="off"
                min={MIN_QUALITY}
                max={100}
                step={5}
                value={quality}
                onChange={(event) => change({ quality: event.target.valueAsNumber })}
              />
            </div>
          )}
        </fieldset>
      </div>

      <div className="action-bar">
        <div className="actions">
          <button type="button" className="button button-primary" disabled={working || !ready.length} onClick={() => void saveAll(named, t.zipName)}>
            {t.download}
          </button>
        </div>
        <ResultActions locale={locale} getFiles={() => asFiles(named)} disabled={working || !ready.length} />
        <p className="help" role="status">
          {working ? t.working : ready.length > 0 && t.total(formatBytes(locale, before), formatBytes(locale, after))}
        </p>
      </div>
    </ImageBoard>
  );
}
