import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { locales } from '../shared/i18n';
import { tools } from './tools';

/**
 * Las direcciones y los `id` ya publicados. Hay enlaces compartidos, favoritos y
 * recientes que dependen de ellos: si esta prueba falla, algo de eso se rompería.
 * Al publicar una herramienta nueva, súmala aquí.
 * Si alguna vez hay que cambiar una, la de antes se queda en public/_redirects.
 */
const published: Record<string, string[]> = {
  'word-counter': [
    '/word-counter/', '/es/contar-palabras/', '/pt/contador-de-palavras/',
    '/fr/compteur-de-mots/', '/de/woerter-zaehlen/', '/it/contare-parole/',
  ],
  'compare-texts': [
    '/compare-texts/', '/es/comparar-textos/', '/pt/comparar-textos/',
    '/fr/comparer-textes/', '/de/texte-vergleichen/', '/it/confrontare-testi/',
  ],
  'transform-text': [
    '/transform-text/', '/es/transformar-texto/', '/pt/transformar-texto/',
    '/fr/transformer-texte/', '/de/text-umwandeln/', '/it/trasformare-testo/',
  ],
  'convert-markdown': [
    '/convert-markdown/', '/es/convertir-markdown/', '/pt/converter-markdown/',
    '/fr/convertir-markdown/', '/de/markdown-umwandeln/', '/it/convertire-markdown/',
  ],
  'test-data': [
    '/test-data/', '/es/datos-de-prueba/', '/pt/dados-de-teste/',
    '/fr/donnees-de-test/', '/de/testdaten/', '/it/dati-di-prova/',
  ],
  'finger-chooser': [
    '/finger-chooser/', '/es/elegir-con-el-dedo/', '/pt/escolher-com-o-dedo/',
    '/fr/choisir-avec-le-doigt/', '/de/finger-auslosen/', '/it/scegliere-con-il-dito/',
  ],
  'passwords': [
    '/password-generator/', '/es/generar-contrasenas/', '/pt/gerador-de-senhas/',
    '/fr/generateur-mots-de-passe/', '/de/passwort-generator/', '/it/generatore-password/',
  ],
  'colors': [
    '/color-converter/', '/es/convertir-colores/', '/pt/conversor-de-cores/',
    '/fr/convertisseur-couleurs/', '/de/farben-umrechnen/', '/it/convertire-colori/',
  ],
  'photo-colors': [
    '/photo-colors/', '/es/colores-de-una-foto/', '/pt/cores-de-uma-foto/',
    '/fr/couleurs-d-une-photo/', '/de/farben-aus-foto/', '/it/colori-di-una-foto/',
  ],
  'merge-pdf': [
    '/merge-pdf/', '/es/unir-pdf/', '/pt/juntar-pdf/',
    '/fr/fusionner-pdf/', '/de/pdf-zusammenfuegen/', '/it/unire-pdf/',
  ],
  'split-pdf': [
    '/split-pdf/', '/es/separar-pdf/', '/pt/dividir-pdf/',
    '/fr/diviser-pdf/', '/de/pdf-teilen/', '/it/dividere-pdf/',
  ],
  'organize-pdf': [
    '/organize-pdf/', '/es/ordenar-pdf/', '/pt/organizar-pdf/',
    '/fr/organiser-pdf/', '/de/pdf-ordnen/', '/it/riordinare-pdf/',
  ],
  'compress-images': [
    '/compress-images/', '/es/comprimir-imagenes/', '/pt/comprimir-imagens/',
    '/fr/compresser-images/', '/de/bilder-komprimieren/', '/it/comprimere-immagini/',
  ],
  'redact-photo': [
    '/redact-photo/', '/es/tapar-datos-de-una-foto/', '/pt/ocultar-dados-em-foto/', '/fr/masquer-donnees-photo/', '/de/foto-schwaerzen/', '/it/oscurare-dati-foto/',
  ],
  'clean-photos': [
    '/remove-photo-data/', '/es/quitar-datos-de-fotos/', '/pt/remover-dados-de-fotos/',
    '/fr/supprimer-donnees-photos/', '/de/fotodaten-entfernen/', '/it/rimuovere-dati-foto/',
  ],
  'images-to-pdf': [
    '/images-to-pdf/', '/es/imagenes-a-pdf/', '/pt/imagens-para-pdf/',
    '/fr/images-en-pdf/', '/de/bilder-zu-pdf/', '/it/immagini-in-pdf/',
  ],
  'rotate-pdf': [
    '/rotate-pdf/', '/es/girar-pdf/', '/pt/girar-pdf/',
    '/fr/pivoter-pdf/', '/de/pdf-drehen/', '/it/ruotare-pdf/',
  ],
  'number-pdf': [
    '/number-pdf/', '/es/numerar-pdf/', '/pt/numerar-pdf/',
    '/fr/numeroter-pdf/', '/de/pdf-nummerieren/', '/it/numerare-pdf/',
  ],
  'sign-pdf': [
    '/sign-pdf/', '/es/firmar-pdf/', '/pt/assinar-pdf/',
    '/fr/signer-pdf/', '/de/pdf-unterschreiben/', '/it/firmare-pdf/',
  ],
  'compress-pdf': [
    '/compress-pdf/', '/es/comprimir-pdf/', '/pt/comprimir-pdf/',
    '/fr/compresser-pdf/', '/de/pdf-komprimieren/', '/it/comprimere-pdf/',
  ],
  'pdf-password': [
    '/pdf-password/', '/es/contrasena-pdf/', '/pt/senha-pdf/',
    '/fr/mot-de-passe-pdf/', '/de/pdf-passwort/', '/it/password-pdf/',
  ],
  'qr-code': [
    '/qr-code/', '/es/codigo-qr/', '/pt/codigo-qr/',
    '/fr/code-qr/', '/de/qr-code/', '/it/codice-qr/',
  ],
  'wheel': [
    '/decision-wheel/', '/es/ruleta-para-decidir/', '/pt/roleta-para-decidir/',
    '/fr/roue-aleatoire/', '/de/gluecksrad/', '/it/ruota-per-decidere/',
  ],
  'pomodoro': [
    '/pomodoro-timer/', '/es/temporizador-pomodoro/', '/pt/temporizador-pomodoro/',
    '/fr/minuteur-pomodoro/', '/de/pomodoro-timer/', '/it/timer-pomodoro/',
  ],
};

it('las herramientas publicadas conservan su id y sus direcciones', () => {
  const current = Object.fromEntries(tools.map((tool) => [tool.id, locales.map((locale) => tool[locale].path)]));
  expect(current).toMatchObject(published);
});

it('las direcciones de cuando el español iba sin prefijo llevan a las de ahora', () => {
  const lines = readFileSync('public/_redirects', 'utf8').split('\n').map((line) => line.split(/\s+/));
  const moved = Object.fromEntries(lines.filter(([, , status]) => status === '301').map(([from, to]) => [from, to]));
  // Las nacidas después del cambio nunca tuvieron una dirección sin prefijo.
  for (const [english, spanish] of Object.entries(published).filter(([id]) => id !== 'finger-chooser').map(([, paths]) => paths)) {
    expect(moved[`/en${english}`]).toBe(english);
    expect(moved[spanish!.replace('/es/', '/')]).toBe(spanish);
  }
});

// Con otro código, como 404, Cloudflare rechaza la publicación entera.
it('_redirects solo usa los códigos que admite Cloudflare', () => {
  const rules = readFileSync('public/_redirects', 'utf8').split('\n').filter((line) => line.startsWith('/'));
  for (const rule of rules) expect(['200', '301', '302', '303', '307', '308'], rule).toContain(rule.trim().split(/\s+/)[2]);
});
