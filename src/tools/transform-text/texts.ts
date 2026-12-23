import type { Localized } from '../../shared/i18n';
import type { SpaceMode, TextFormat } from './processor';

/** Cada nombre está escrito en su propio formato. Los de programación son iguales en todos los idiomas. */
const code = {
  snake: 'snake_case',
  camel: 'camelCase',
  pascal: 'PascalCase',
  kebab: 'kebab-case',
  constant: 'CONSTANT_CASE',
  dot: 'dot.case',
};
const esFormats: Record<TextFormat, string> = {
  none: 'Sin cambios',
  upper: 'MAYÚSCULAS',
  lower: 'minúsculas',
  sentence: 'Como una oración',
  title: 'Cada Palabra',
  ...code,
};
const esSpaces: Record<SpaceMode, string> = { keep: 'Dejarlos igual', extra: 'Quitar los de más', all: 'Quitar todos' };

const es = {
  label: 'Tu texto',
  placeholder: 'Escribe o pega tu texto aquí',
  clear: 'Borrar texto',
  prose: 'Para escribir',
  code: 'Para programar',
  formats: esFormats,
  codeHelp: 'Cada línea se convierte en un nombre, sin tildes, signos ni espacios.',
  spaces: 'Espacios',
  spaceModes: esSpaces,
  result: 'Resultado',
  resultPlaceholder: 'Aquí verás el resultado',
  copy: 'Copiar resultado',
  download: 'Descargar',
  downloadResult: 'Descargar resultado',
  /** Cómo se llama el archivo que se descarga. */
  fileName: 'texto-transformado',
};

const en: typeof es = {
  label: 'Your text',
  placeholder: 'Type or paste your text here',
  clear: 'Clear text',
  prose: 'For writing',
  code: 'For coding',
  formats: { none: 'No changes', upper: 'UPPERCASE', lower: 'lowercase', sentence: 'Like a sentence', title: 'Each Word', ...code },
  codeHelp: 'Each line becomes one name, without accents, symbols or spaces.',
  spaces: 'Spaces',
  spaceModes: { keep: 'Keep them', extra: 'Remove extra ones', all: 'Remove all' },
  result: 'Result',
  resultPlaceholder: 'You will see the result here',
  copy: 'Copy result',
  download: 'Download',
  downloadResult: 'Download result',
  fileName: 'transformed-text',
};

const pt: typeof es = {
  label: 'Seu texto',
  placeholder: 'Escreva ou cole seu texto aqui',
  clear: 'Limpar texto',
  prose: 'Para escrever',
  code: 'Para programar',
  formats: { none: 'Sem mudanças', upper: 'MAIÚSCULAS', lower: 'minúsculas', sentence: 'Como uma frase', title: 'Cada Palavra', ...code },
  codeHelp: 'Cada linha vira um nome, sem acentos, sinais nem espaços.',
  spaces: 'Espaços',
  spaceModes: { keep: 'Deixar como estão', extra: 'Remover os que sobram', all: 'Remover todos' },
  result: 'Resultado',
  resultPlaceholder: 'Aqui você verá o resultado',
  copy: 'Copiar resultado',
  download: 'Baixar',
  downloadResult: 'Baixar resultado',
  fileName: 'texto-transformado',
};

const fr: typeof es = {
  label: 'Votre texte',
  placeholder: 'Écrivez ou collez votre texte ici',
  clear: 'Effacer le texte',
  prose: 'Pour écrire',
  code: 'Pour programmer',
  formats: { none: 'Sans changement', upper: 'MAJUSCULES', lower: 'minuscules', sentence: 'Comme une phrase', title: 'Chaque Mot', ...code },
  codeHelp: 'Chaque ligne devient un nom, sans accents, signes ni espaces.',
  spaces: 'Espaces',
  spaceModes: { keep: 'Les laisser', extra: 'Retirer ceux en trop', all: 'Tous les retirer' },
  result: 'Résultat',
  resultPlaceholder: 'Le résultat s’affichera ici',
  copy: 'Copier le résultat',
  download: 'Télécharger',
  downloadResult: 'Télécharger le résultat',
  fileName: 'texte-transforme',
};

const de: typeof es = {
  label: 'Dein Text',
  placeholder: 'Schreibe oder füge deinen Text hier ein',
  clear: 'Text löschen',
  prose: 'Zum Schreiben',
  code: 'Zum Programmieren',
  formats: { none: 'Unverändert', upper: 'GROSSBUCHSTABEN', lower: 'kleinbuchstaben', sentence: 'Wie ein Satz', title: 'Jedes Wort', ...code },
  codeHelp: 'Jede Zeile wird zu einem Namen, ohne Akzente, Satzzeichen und Leerzeichen.',
  spaces: 'Leerzeichen',
  spaceModes: { keep: 'So lassen', extra: 'Überflüssige entfernen', all: 'Alle entfernen' },
  result: 'Ergebnis',
  resultPlaceholder: 'Hier siehst du das Ergebnis',
  copy: 'Ergebnis kopieren',
  download: 'Herunterladen',
  downloadResult: 'Ergebnis herunterladen',
  fileName: 'umgewandelter-text',
};

const it: typeof es = {
  label: 'Il tuo testo',
  placeholder: 'Scrivi o incolla qui il tuo testo',
  clear: 'Cancella testo',
  prose: 'Per scrivere',
  code: 'Per programmare',
  formats: { none: 'Senza modifiche', upper: 'MAIUSCOLE', lower: 'minuscole', sentence: 'Come una frase', title: 'Ogni Parola', ...code },
  codeHelp: 'Ogni riga diventa un nome, senza accenti, segni né spazi.',
  spaces: 'Spazi',
  spaceModes: { keep: 'Lasciarli così', extra: 'Togliere quelli in più', all: 'Toglierli tutti' },
  result: 'Risultato',
  resultPlaceholder: 'Qui vedrai il risultato',
  copy: 'Copia risultato',
  download: 'Scarica',
  downloadResult: 'Scarica risultato',
  fileName: 'testo-trasformato',
};

export const texts: Localized<typeof es> = { es, en, pt, fr, de, it };
