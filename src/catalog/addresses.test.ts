import { expect, it } from 'vitest';
import { locales } from '../shared/i18n';
import { tools } from './tools';

/**
 * Las direcciones y los `id` ya publicados. Hay enlaces compartidos, favoritos y
 * recientes que dependen de ellos: si esta prueba falla, algo de eso se rompería.
 * Al publicar una herramienta nueva, súmala aquí.
 */
const published: Record<string, string[]> = {
  'word-counter': [
    '/contar-palabras/', '/en/word-counter/', '/pt/contador-de-palavras/',
    '/fr/compteur-de-mots/', '/de/woerter-zaehlen/', '/it/contare-parole/',
  ],
  'compare-texts': [
    '/comparar-textos/', '/en/compare-texts/', '/pt/comparar-textos/',
    '/fr/comparer-textes/', '/de/texte-vergleichen/', '/it/confrontare-testi/',
  ],
  'transform-text': [
    '/transformar-texto/', '/en/transform-text/', '/pt/transformar-texto/',
    '/fr/transformer-texte/', '/de/text-umwandeln/', '/it/trasformare-testo/',
  ],
  'convert-markdown': [
    '/convertir-markdown/', '/en/convert-markdown/', '/pt/converter-markdown/',
    '/fr/convertir-markdown/', '/de/markdown-umwandeln/', '/it/convertire-markdown/',
  ],
  'test-data': [
    '/datos-de-prueba/', '/en/test-data/', '/pt/dados-de-teste/',
    '/fr/donnees-de-test/', '/de/testdaten/', '/it/dati-di-prova/',
  ],
  'passwords': [
    '/generar-contrasenas/', '/en/password-generator/', '/pt/gerador-de-senhas/',
    '/fr/generateur-mots-de-passe/', '/de/passwort-generator/', '/it/generatore-password/',
  ],
  'colors': [
    '/convertir-colores/', '/en/color-converter/', '/pt/conversor-de-cores/',
    '/fr/convertisseur-couleurs/', '/de/farben-umrechnen/', '/it/convertire-colori/',
  ],
  'photo-colors': [
    '/colores-de-una-foto/', '/en/photo-colors/', '/pt/cores-de-uma-foto/',
    '/fr/couleurs-d-une-photo/', '/de/farben-aus-foto/', '/it/colori-di-una-foto/',
  ],
  'merge-pdf': [
    '/unir-pdf/', '/en/merge-pdf/', '/pt/juntar-pdf/',
    '/fr/fusionner-pdf/', '/de/pdf-zusammenfuegen/', '/it/unire-pdf/',
  ],
  'split-pdf': [
    '/separar-pdf/', '/en/split-pdf/', '/pt/dividir-pdf/',
    '/fr/diviser-pdf/', '/de/pdf-teilen/', '/it/dividere-pdf/',
  ],
  'organize-pdf': [
    '/ordenar-pdf/', '/en/organize-pdf/', '/pt/organizar-pdf/',
    '/fr/organiser-pdf/', '/de/pdf-ordnen/', '/it/riordinare-pdf/',
  ],
  'compress-images': [
    '/comprimir-imagenes/', '/en/compress-images/', '/pt/comprimir-imagens/',
    '/fr/compresser-images/', '/de/bilder-komprimieren/', '/it/comprimere-immagini/',
  ],
  'clean-photos': [
    '/quitar-datos-de-fotos/', '/en/remove-photo-data/', '/pt/remover-dados-de-fotos/',
    '/fr/supprimer-donnees-photos/', '/de/fotodaten-entfernen/', '/it/rimuovere-dati-foto/',
  ],
  'images-to-pdf': [
    '/imagenes-a-pdf/', '/en/images-to-pdf/', '/pt/imagens-para-pdf/',
    '/fr/images-en-pdf/', '/de/bilder-zu-pdf/', '/it/immagini-in-pdf/',
  ],
  'rotate-pdf': [
    '/girar-pdf/', '/en/rotate-pdf/', '/pt/girar-pdf/',
    '/fr/pivoter-pdf/', '/de/pdf-drehen/', '/it/ruotare-pdf/',
  ],
  'number-pdf': [
    '/numerar-pdf/', '/en/number-pdf/', '/pt/numerar-pdf/',
    '/fr/numeroter-pdf/', '/de/pdf-nummerieren/', '/it/numerare-pdf/',
  ],
  'sign-pdf': [
    '/firmar-pdf/', '/en/sign-pdf/', '/pt/assinar-pdf/',
    '/fr/signer-pdf/', '/de/pdf-unterschreiben/', '/it/firmare-pdf/',
  ],
  'compress-pdf': [
    '/comprimir-pdf/', '/en/compress-pdf/', '/pt/comprimir-pdf/',
    '/fr/compresser-pdf/', '/de/pdf-komprimieren/', '/it/comprimere-pdf/',
  ],
  'pdf-password': [
    '/contrasena-pdf/', '/en/pdf-password/', '/pt/senha-pdf/',
    '/fr/mot-de-passe-pdf/', '/de/pdf-passwort/', '/it/password-pdf/',
  ],
  'qr-code': [
    '/codigo-qr/', '/en/qr-code/', '/pt/codigo-qr/',
    '/fr/code-qr/', '/de/qr-code/', '/it/codice-qr/',
  ],
  'wheel': [
    '/ruleta-para-decidir/', '/en/decision-wheel/', '/pt/roleta-para-decidir/',
    '/fr/roue-aleatoire/', '/de/gluecksrad/', '/it/ruota-per-decidere/',
  ],
};

it('las herramientas publicadas conservan su id y sus direcciones', () => {
  const current = Object.fromEntries(tools.map((tool) => [tool.id, locales.map((locale) => tool[locale].path)]));
  expect(current).toMatchObject(published);
});
