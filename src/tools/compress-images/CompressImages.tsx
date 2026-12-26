import { ChevronDown } from 'lucide-preact';
import { useEffect, useRef, useState } from 'preact/compat';
import { difference } from '../../shared/compression/difference';
import LevelChoices from '../../shared/compression/LevelChoices';
import { strengths, type Strength } from '../../shared/compression/levels';
import WeightChange from '../../shared/compression/WeightChange';
import { withoutExtension } from '../../shared/files';
import { formatBytes, formatPercent } from '../../shared/format';
import type { Locale } from '../../shared/i18n';
import ImageBoard from '../../shared/image/ImageBoard';
import { asFiles, saveAll } from '../../shared/image/save';
import { useImages, type ImageItem } from '../../shared/image/useImages';
import ResultActions from '../../shared/ResultActions';
import { useSaved } from '../../shared/storage';
import RadioChoices from '../../shared/ui/RadioChoices';
import Range from '../../shared/ui/Range';
import SplitButton from '../../shared/ui/SplitButton';
import TextField from '../../shared/ui/TextField';
import { canDrawInWorker, workerTask } from '../../shared/background';
import { compress, type Compressed } from './compress';
import { DEFAULTS, EXTENSIONS, formats, isBetween, MIN_QUALITY, modes, QUALITIES, restoreOptions, resultKey, SIDE, sizes, targetType, WEIGHT, type Format, type Options } from './processor';
import { texts } from './texts';
import { canWriteWebp } from './webp';
import './compress-images.css';

const compressor = workerTask(() => new Worker(new URL('./compress.worker.ts', import.meta.url), { type: 'module' }), compress, canDrawInWorker);

/** Lo ya comprimido de una imagen, según `resultKey`. Es null si falló o no cupo en el peso pedido. */
type Results = ReadonlyMap<string, Compressed | null>;

export default function CompressImages({ locale, initialFiles }: { locale: Locale; initialFiles?: File[] }) {
  const t = texts[locale];
  const images = useImages(locale, initialFiles);
  const [saved, setOptions] = useSaved<Options>('compress-images', DEFAULTS, restoreOptions);
  /** Null mientras se comprueba. */
  const [webp, setWebp] = useState<boolean | null>(null);
  const [results, setResults] = useState<ReadonlyMap<number, Results>>(new Map());
  /** La lista de formatos está abierta: hay que decir cuánto pesaría con cada uno. */
  const [comparing, setComparing] = useState(false);
  const [more, setMore] = useState(false);
  const latest = useRef(results);
  latest.current = results;

  const options = saved.format === 'webp' && webp === false ? { ...saved, format: DEFAULTS.format } : saved;
  const { format, size, side, mode, quality, weight } = options;
  const choose = (changes: Partial<Options>) => setOptions({ ...options, ...changes });
  const validSide = size !== 'other' || isBetween(side, SIDE);
  const validWeight = mode !== 'weight' || isBetween(weight, WEIGHT);
  const valid = validSide && validWeight;

  const typeOf = (file: File, { format }: Options = options) => targetType(format, file.type, webp === true);
  // Con «el mismo formato», un PNG no tiene calidad que elegir.
  const onlyPng = images.usable.length > 0 && images.usable.every(({ file }) => typeOf(file) === 'image/png');
  const withLevels = mode === 'quality' && !onlyPng;
  const atLevel = (level: Strength): Options => ({ ...options, quality: QUALITIES[level] });
  const level = strengths.find((item) => QUALITIES[item] === quality);
  const available = webp === false ? formats.filter((item) => item !== 'webp') : formats;
  const inFormat = (item: Format): Options => ({ ...options, format: item });
  /** Lo elegido y, después, los otros formatos y niveles, para decir cuánto pesaría con cada uno. */
  const wanted = [options, ...(comparing ? available.map(inFormat) : []), ...(withLevels ? strengths.map(atLevel) : [])];
  const key = JSON.stringify(wanted);

  useEffect(() => {
    compressor.prepare();
    void canWriteWebp().then(setWebp);
  }, []);

  // Lo guardado puede estar a medias: que se vea dónde.
  useEffect(() => {
    if (!valid) setMore(true);
  }, [valid]);

  // De una en una y con lo último elegido: cambiar algo deja a medias lo anterior.
  useEffect(() => {
    if (!valid || webp === null) return;
    const stop = new AbortController();
    const timer = setTimeout(async () => {
      const keys = new Map(images.usable.map(({ id, file }) => [id, new Set(wanted.map((item) => resultKey(item, typeOf(file, item))))]));
      const done = new Map([...latest.current].map(([id, known]) => [id, new Set(known.keys())]));
      for (const item of wanted) {
        for (const { id, file } of images.usable) {
          const name = resultKey(item, typeOf(file, item));
          if (done.get(id)?.has(name)) continue;
          const made = await compressor.run({ file, options: item, canWebp: webp }, stop.signal).catch(() => null);
          if (stop.signal.aborted) return;
          done.set(id, (done.get(id) ?? new Set()).add(name));
          // Lo que ya no hace falta se suelta, para no llenar la memoria.
          setResults((current) => {
            const kept = new Map([...current].filter(([other]) => keys.has(other)));
            const known = [...(current.get(id) ?? [])].filter(([other]) => keys.get(id)!.has(other));
            return kept.set(id, new Map([...known, [name, made]]));
          });
        }
      }
    }, 250);
    return () => {
      stop.abort();
      clearTimeout(timer);
    };
  }, [images.items, key, valid, webp]);

  /** Undefined mientras no se sabe. */
  const resultOf = ({ id, file }: ImageItem, item: Options) => (valid ? results.get(id)?.get(resultKey(item, typeOf(file, item))) : undefined);

  /** Todas las imágenes juntas, con unas opciones. Las que fallan no cuentan: tampoco se descargan. */
  function totalWith(item: Options) {
    const known = images.usable.map((image) => ({ file: image.file, made: resultOf(image, item) }));
    const ready = known.flatMap(({ file, made }) => (made ? [{ file, made }] : []));
    const done = known.filter(({ made }) => made !== undefined).length;
    const finished = !images.opening && done === known.length;
    return {
      ready,
      progress: known.length ? done / known.length : 0,
      finished,
      before: (finished && ready.length ? ready : known).reduce((total, { file }) => total + file.size, 0),
      after: finished && ready.length ? ready.reduce((total, { made }) => total + made.blob.size, 0) : undefined,
    };
  }

  const total = totalWith(options);
  const { ready } = total;
  const working = valid && !total.finished;
  const byLevel = { light: totalWith(atLevel('light')), medium: totalWith(atLevel('medium')), strong: totalWith(atLevel('strong')) };

  /** « (−59 %)», o nada si pesa casi lo mismo. */
  function change(from: number, to: number) {
    const value = difference(from, to);
    return value === 0 ? '' : ` (${value > 0 ? '+' : '−'}${formatPercent(locale, Math.abs(value))})`;
  }

  function detail(image: ImageItem) {
    const made = resultOf(image, options);
    if (!valid) return null;
    if (made === undefined) return <span>{t.working}</span>;
    if (!made) return <span className="images-problem">{mode === 'weight' ? t.tooHeavy : t.failed}</span>;
    const { blob, width, height, type } = made;
    return (
      <span className="compress-result">
        <strong>{formatBytes(locale, blob.size)}{change(image.file.size, blob.size)}</strong>, {width} × {height} px, {EXTENSIONS[type].toUpperCase()}
      </span>
    );
  }

  const named = ready.map(({ file, made }) => ({ name: `${withoutExtension(file.name)}-${t.suffix}.${EXTENSIONS[made.type]}`, blob: made.blob }));

  /** Con «el mismo formato» se dice cuál es, si todas salen en el mismo. */
  const types = new Set(images.usable.map(({ file }) => EXTENSIONS[typeOf(file)].toUpperCase()));
  const target = format !== 'same' ? t.formats[format] : types.size === 1 ? [...types][0]! : null;

  function weightIn(item: Format) {
    if (!comparing || !valid) return null;
    const { finished, after } = totalWith(inFormat(item));
    return finished ? after !== undefined && formatBytes(locale, after) : '…';
  }

  /** Lo elegido en «Más opciones», para saberlo sin abrirlas. */
  const chosen = [
    size === 'original' ? t.originalSize : t.upTo(size === 'other' ? side : size),
    mode === 'weight' ? t.atMost(weight) : level || onlyPng ? t.noMaximum : `${t.quality}: ${quality}`,
  ].join(', ');

  const number = (id: string, label: string, value: string, isValid: boolean, [min, max]: readonly [number, number], onChange: (value: string) => void) => (
    <div className="compress-number">
      <TextField
        id={id}
        label={label}
        error={!isValid && t.between(min, max)}
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={value}
        onChange={onChange}
      />
    </div>
  );

  return (
    <ImageBoard locale={locale} images={images} detail={detail}>
      {images.usable.length > 0 && (
        <WeightChange locale={locale} before={total.before} after={total.after} progress={total.progress} unknown={!working} />
      )}

      <div className="images-options">
        {withLevels && (
          <LevelChoices
            locale={locale}
            value={level}
            help={t.help}
            before={total.before}
            weights={{ light: byLevel.light.after, medium: byLevel.medium.after, strong: byLevel.strong.after }}
            calculating={working || !valid ? undefined : strengths.find((item) => !byLevel[item].finished)}
            onChange={(item) => choose({ quality: QUALITIES[item] })}
          />
        )}
        {mode === 'quality' && onlyPng && <p>{t.pngHelp}</p>}

        <details className="compress-more" open={more} onToggle={(event) => setMore(event.currentTarget.open)}>
          <summary>
            <span>{t.more}{valid && !more && <small>{chosen}</small>}</span>
            <ChevronDown aria-hidden="true" strokeWidth={3} />
          </summary>
          <div>
            <fieldset>
              <legend>{t.mode}</legend>
              <RadioChoices name="mode" options={modes} value={mode} label={(item) => t.modes[item]} onChange={(item) => choose({ mode: item })} />
              {mode === 'weight' && number('compress-weight', t.weight, weight, validWeight, WEIGHT, (value) => choose({ weight: value }))}
              {withLevels && (
                <div className="compress-number">
                  <Range id="compress-quality" label={t.quality} showValue min={MIN_QUALITY} max={100} step={5} value={quality} onChange={(value) => choose({ quality: value })} />
                </div>
              )}
            </fieldset>
            <fieldset>
              <legend>{t.size}</legend>
              <RadioChoices name="size" options={sizes} value={size} label={(item) => t.sizes[item]} onChange={(item) => choose({ size: item })} />
              <p className="help">{t.sizeHelp}</p>
              {size === 'other' && number('compress-side', t.side, side, validSide, SIDE, (value) => choose({ side: value }))}
            </fieldset>
          </div>
        </details>
        <p className="help">{t.hidden}</p>
      </div>

      <div className="action-bar">
        <div className="actions">
          <SplitButton
            disabled={working || !ready.length}
            onClick={() => void saveAll(named, t.zipName)}
            label={t.format}
            options={available}
            value={format}
            text={(item) => t.formats[item]}
            help={(item) => t.formatHelp[item]}
            detail={weightIn}
            onChange={(item) => choose({ format: item })}
            onToggle={setComparing}
          >
            {target ? t.downloadAs(target) : t.download}
          </SplitButton>
        </div>
        <ResultActions locale={locale} getFiles={() => asFiles(named)} disabled={working || !ready.length} />
      </div>
    </ImageBoard>
  );
}
