import { ArrowLeft } from 'lucide-react';
import { lazy, Suspense, useEffect, useRef } from 'react';
import { isPdf } from '../shared/files';
import type { Locale } from '../shared/i18n';
import { recordVisit } from '../shared/recents';
import { texts as sharedTexts } from '../shared/texts';
import type { Tool } from '../shared/tool';
import { convertMarkdown } from '../tools/convert-markdown/tool';
import { mergePdf } from '../tools/merge-pdf/tool';
import { organizePdf } from '../tools/organize-pdf/tool';
import { photoColors } from '../tools/photo-colors/tool';
import { splitPdf } from '../tools/split-pdf/tool';
import { wordCounter } from '../tools/word-counter/tool';
import { texts } from './texts';

// El código de cada herramienta se descarga solo si hace falta.
const ConvertMarkdown = lazy(() => import('../tools/convert-markdown/ConvertMarkdown'));
const MergePdf = lazy(() => import('../tools/merge-pdf/MergePdf'));
const OrganizePdf = lazy(() => import('../tools/organize-pdf/OrganizePdf'));
const PhotoColors = lazy(() => import('../tools/photo-colors/PhotoColors'));
const SplitPdf = lazy(() => import('../tools/split-pdf/SplitPdf'));
const WordCounter = lazy(() => import('../tools/word-counter/WordCounter'));

/** Lo que se puede hacer con un solo PDF y con un Markdown: se pregunta cuál. */
const pdfTools = [mergePdf, splitPdf, organizePdf];
const markdownTools = [convertMarkdown, wordCounter];

export interface Opened {
  files: File[];
  /** Sin herramienta todavía: falta elegir qué hacer con el archivo. */
  tool?: Tool;
}

/**
 * Los archivos elegidos en la portada viven en la memoria de esa página y se
 * perderían al navegar a otra. Por eso la herramienta se abre ahí mismo.
 */
export default function OpenedFiles({
  opened: { files, tool },
  locale,
  onChoose,
  onBack,
}: {
  opened: Opened;
  locale: Locale;
  onChoose: (tool: Tool) => void;
  onBack: () => void;
}) {
  const t = texts[locale];
  const heading = useRef<HTMLHeadingElement>(null);
  const file = files[0]!;
  const [question, options] = isPdf(file) ? [t.whatToDo, pdfTools] : [t.whatToDoText, markdownTools];

  useEffect(() => {
    heading.current?.focus();
    if (tool) recordVisit(tool.id);
  }, [tool]);

  return (
    <div className="wrap tool">
      <button type="button" className="tool-back" onClick={onBack}>
        <ArrowLeft aria-hidden="true" strokeWidth={2.75} />
        <span>{sharedTexts[locale].back}</span>
      </button>
      <h1 ref={heading} tabIndex={-1}>{tool ? tool[locale].name : question}</h1>
      <p className="tool-summary">{tool ? tool[locale].summary : file.name}</p>
      {!tool && (
        <ul className="catalog">
          {options.map((option) => (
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
      <Suspense fallback={<p className="notice">{t.opening}</p>}>
        {tool === mergePdf && <MergePdf locale={locale} initialFiles={files} />}
        {tool === splitPdf && <SplitPdf locale={locale} initialFile={file} />}
        {tool === organizePdf && <OrganizePdf locale={locale} initialFile={file} />}
        {tool === convertMarkdown && <ConvertMarkdown locale={locale} initialFile={file} />}
        {tool === photoColors && <PhotoColors locale={locale} initialFile={file} />}
        {tool === wordCounter && <WordCounter locale={locale} initialFile={file} />}
      </Suspense>
    </div>
  );
}
