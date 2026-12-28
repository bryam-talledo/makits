import { ArrowLeft } from 'lucide-preact';
import { lazy, Suspense, useEffect, useRef } from 'preact/compat';
import type { Opened } from '../shared/continue';
import { isImage, isPdf } from '../shared/files';
import type { Locale } from '../shared/i18n';
import { texts as imageTexts } from '../shared/image/texts';
import { recordVisit } from '../shared/recents';
import { texts as sharedTexts } from '../shared/texts';
import type { Tool } from '../shared/tool';
import { cleanPhotos } from '../tools/clean-photos/tool';
import { compressImages } from '../tools/compress-images/tool';
import { convertMarkdown } from '../tools/convert-markdown/tool';
import { imagesToPdf } from '../tools/images-to-pdf/tool';
import { mergePdf } from '../tools/merge-pdf/tool';
import { pdfPassword } from '../tools/pdf-password/tool';
import { compressPdf } from '../tools/compress-pdf/tool';
import { signPdf } from '../tools/sign-pdf/tool';
import { rotatePdf } from '../tools/rotate-pdf/tool';
import { numberPdf } from '../tools/number-pdf/tool';
import { organizePdf } from '../tools/organize-pdf/tool';
import { photoColors } from '../tools/photo-colors/tool';
import { redactPhoto } from '../tools/redact-photo/tool';
import { splitPdf } from '../tools/split-pdf/tool';
import { wordCounter } from '../tools/word-counter/tool';
import LoadBoundary from './LoadBoundary';
import { texts } from './texts';
import { tools } from './tools';
import './catalog.css';

// El código de cada herramienta se descarga solo si hace falta.
const CleanPhotos = lazy(() => import('../tools/clean-photos/CleanPhotos'));
const CompressImages = lazy(() => import('../tools/compress-images/CompressImages'));
const ConvertMarkdown = lazy(() => import('../tools/convert-markdown/ConvertMarkdown'));
const ImagesToPdf = lazy(() => import('../tools/images-to-pdf/ImagesToPdf'));
const RotatePdf = lazy(() => import('../tools/rotate-pdf/RotatePdf'));
const SignPdf = lazy(() => import('../tools/sign-pdf/SignPdf'));
const CompressPdf = lazy(() => import('../tools/compress-pdf/CompressPdf'));
const PdfPassword = lazy(() => import('../tools/pdf-password/PdfPassword'));
const MergePdf = lazy(() => import('../tools/merge-pdf/MergePdf'));
const NumberPdf = lazy(() => import('../tools/number-pdf/NumberPdf'));
const OrganizePdf = lazy(() => import('../tools/organize-pdf/OrganizePdf'));
const PhotoColors = lazy(() => import('../tools/photo-colors/PhotoColors'));
const RedactPhoto = lazy(() => import('../tools/redact-photo/RedactPhoto'));
const SplitPdf = lazy(() => import('../tools/split-pdf/SplitPdf'));
const WordCounter = lazy(() => import('../tools/word-counter/WordCounter'));

/** Lo que se puede hacer con cada tipo de archivo: se pregunta cuál. */
const pdfTools = [mergePdf, splitPdf, organizePdf, rotatePdf, numberPdf, signPdf, compressPdf, pdfPassword];
const markdownTools = [convertMarkdown, wordCounter];
const imageTools = [compressImages, cleanPhotos, imagesToPdf];

/** Pregunta qué hacer con unos archivos, si hace falta, y abre ahí mismo la herramienta. */
export default function OpenedFiles({
  opened: { files, tool },
  from,
  locale,
  onChoose,
  onBack,
}: {
  opened: Opened;
  /** La herramienta que creó los archivos, si se viene de otra: no se vuelve a ofrecer. */
  from?: string;
  locale: Locale;
  onChoose: (tool: Tool) => void;
  onBack: () => void;
}) {
  const t = texts[locale];
  const heading = useRef<HTMLHeadingElement>(null);
  const file = files[0]!;
  const several = files.length > 1;
  const origin = tools.find(({ id }) => id === from);
  const [question, options] = isPdf(file)
    ? [t.whatToDo, pdfTools]
    : isImage(file)
      ? [several ? t.whatToDoImages : t.whatToDoImage, several ? imageTools : [redactPhoto, ...imageTools, photoColors]]
      : [t.whatToDoText, markdownTools];

  useEffect(() => {
    heading.current?.focus();
    if (tool) recordVisit(tool.id);
  }, [tool]);

  return (
    <div className="wrap tool" data-tool={tool?.id}>
      <button type="button" className="tool-back" onClick={onBack}>
        <ArrowLeft aria-hidden="true" strokeWidth={2.75} />
        <span>{origin ? t.backTo(origin[locale].name) : sharedTexts[locale].back}</span>
      </button>
      <div className="tool-title"><h1 ref={heading} tabIndex={-1}>{tool ? tool[locale].name : question}</h1></div>
      <p className="tool-summary">{tool ? tool[locale].summary : several ? imageTexts[locale].images(files.length) : file.name}</p>
      {!tool && (
        <ul className="catalog">
          {options.filter((option) => option !== origin).map((option) => (
            <li key={option.id}>
              <button type="button" className="card" data-category={option.category} onClick={() => onChoose(option)}>
                <option.icon aria-hidden="true" strokeWidth={2.5} />
                <strong>{option[locale].name}</strong>
                <span>{option[locale].summary}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <LoadBoundary message={t.loadFailed}>
        <Suspense fallback={<p className="notice">{t.opening}</p>}>
          {tool === mergePdf && <MergePdf locale={locale} initialFiles={files} />}
          {tool === splitPdf && <SplitPdf locale={locale} initialFile={file} />}
          {tool === organizePdf && <OrganizePdf locale={locale} initialFile={file} />}
          {tool === cleanPhotos && <CleanPhotos locale={locale} initialFiles={files} />}
          {tool === compressImages && <CompressImages locale={locale} initialFiles={files} />}
          {tool === imagesToPdf && <ImagesToPdf locale={locale} initialFiles={files} />}
          {tool === rotatePdf && <RotatePdf locale={locale} initialFile={file} />}
          {tool === numberPdf && <NumberPdf locale={locale} initialFile={file} />}
          {tool === signPdf && <SignPdf locale={locale} initialFile={file} />}
          {tool === compressPdf && <CompressPdf locale={locale} initialFile={file} />}
          {tool === pdfPassword && <PdfPassword locale={locale} initialFile={file} />}
          {tool === convertMarkdown && <ConvertMarkdown locale={locale} initialFile={file} />}
          {tool === redactPhoto && <RedactPhoto locale={locale} initialFile={file} />}
          {tool === photoColors && <PhotoColors locale={locale} initialFile={file} />}
          {tool === wordCounter && <WordCounter locale={locale} initialFile={file} />}
        </Suspense>
      </LoadBoundary>
    </div>
  );
}
