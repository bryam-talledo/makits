import type { Tool } from '../shared/tool';
import { tools } from './tools';

/** Lo que alguien suele necesitar antes o después de cada herramienta, de lo más a lo menos probable. */
const related: Record<string, string[]> = {
  'word-counter': ['transform-text', 'compare-texts', 'convert-markdown'],
  'compare-texts': ['transform-text', 'word-counter', 'convert-markdown'],
  'transform-text': ['word-counter', 'compare-texts', 'test-data'],
  'convert-markdown': ['word-counter', 'compare-texts', 'merge-pdf'],
  'test-data': ['passwords', 'transform-text', 'qr-code'],
  passwords: ['pdf-password', 'test-data', 'wheel'],
  colors: ['photo-colors', 'qr-code', 'compress-images'],
  'qr-code': ['colors', 'passwords', 'images-to-pdf'],
  wheel: ['finger-chooser', 'pomodoro', 'passwords'],
  'finger-chooser': ['wheel', 'pomodoro', 'test-data'],
  pomodoro: ['wheel', 'word-counter', 'transform-text'],
  'compress-images': ['clean-photos', 'images-to-pdf', 'photo-colors'],
  'clean-photos': ['redact-photo', 'compress-images', 'images-to-pdf'],
  'redact-photo': ['clean-photos', 'compress-images', 'images-to-pdf'],
  'photo-colors': ['colors', 'compress-images', 'clean-photos'],
  'merge-pdf': ['organize-pdf', 'compress-pdf', 'split-pdf'],
  'split-pdf': ['organize-pdf', 'merge-pdf', 'rotate-pdf'],
  'organize-pdf': ['rotate-pdf', 'number-pdf', 'merge-pdf'],
  'rotate-pdf': ['organize-pdf', 'split-pdf', 'sign-pdf'],
  'number-pdf': ['organize-pdf', 'merge-pdf', 'sign-pdf'],
  'sign-pdf': ['pdf-password', 'compress-pdf', 'merge-pdf'],
  'compress-pdf': ['split-pdf', 'merge-pdf', 'compress-images'],
  'pdf-password': ['sign-pdf', 'compress-pdf', 'passwords'],
  'images-to-pdf': ['compress-images', 'merge-pdf', 'compress-pdf'],
};

export const relatedTo = (tool: Tool): Tool[] => (related[tool.id] ?? []).map((id) => tools.find((item) => item.id === id)!);
