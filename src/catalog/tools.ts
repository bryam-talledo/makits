import type { Locale } from '../shared/i18n';
import { withoutAccents } from '../shared/plain-text';
import type { Tool } from '../shared/tool';
import { cleanPhotos } from '../tools/clean-photos/tool';
import { colors } from '../tools/colors/tool';
import { compareTexts } from '../tools/compare-texts/tool';
import { compressImages } from '../tools/compress-images/tool';
import { compressPdf } from '../tools/compress-pdf/tool';
import { convertMarkdown } from '../tools/convert-markdown/tool';
import { fingerChooser } from '../tools/finger-chooser/tool';
import { imagesToPdf } from '../tools/images-to-pdf/tool';
import { mergePdf } from '../tools/merge-pdf/tool';
import { numberPdf } from '../tools/number-pdf/tool';
import { organizePdf } from '../tools/organize-pdf/tool';
import { passwords } from '../tools/passwords/tool';
import { pdfPassword } from '../tools/pdf-password/tool';
import { photoColors } from '../tools/photo-colors/tool';
import { pomodoro } from '../tools/pomodoro/tool';
import { qrCode } from '../tools/qr-code/tool';
import { redactPhoto } from '../tools/redact-photo/tool';
import { rotatePdf } from '../tools/rotate-pdf/tool';
import { signPdf } from '../tools/sign-pdf/tool';
import { splitPdf } from '../tools/split-pdf/tool';
import { testData } from '../tools/test-data/tool';
import { transformText } from '../tools/transform-text/tool';
import { wheel } from '../tools/wheel/tool';
import { wordCounter } from '../tools/word-counter/tool';
import { texts } from './texts';

/** De aquí salen el listado, los filtros y el buscador. */
export const tools: Tool[] = [
  wordCounter,
  compareTexts,
  transformText,
  convertMarkdown,
  testData,
  passwords,
  colors,
  qrCode,
  wheel,
  fingerChooser,
  pomodoro,
  compressImages,
  redactPhoto,
  cleanPhotos,
  photoColors,
  mergePdf,
  splitPdf,
  organizePdf,
  rotatePdf,
  numberPdf,
  signPdf,
  compressPdf,
  pdfPassword,
  imagesToPdf,
];

const normalize = (text: string) => withoutAccents(text.toLowerCase());

/** Cada palabra buscada debe aparecer en la categoría, el nombre, el resumen o los sinónimos. */
export function searchTools(query: string, locale: Locale): Tool[] {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  return tools.filter((tool) => {
    const { name, summary, keywords } = tool[locale];
    const haystack = normalize(`${texts[locale].categories[tool.category]} ${name} ${summary} ${keywords}`);
    return terms.every((term) => haystack.includes(term));
  });
}
