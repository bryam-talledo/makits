import { KeyRound } from 'lucide-react';
import type { Tool } from '../../shared/tool';

export const passwords: Tool = {
  id: 'passwords',
  category: 'utilities',
  icon: KeyRound,
  es: {
    path: '/generar-contrasenas/',
    name: 'Generar contraseñas',
    summary: 'Contraseñas, frases y PIN al azar, con el largo que elijas.',
    keywords: 'clave claves password segura aleatoria generador seguridad frase pin diceware palabras',
  },
  en: {
    path: '/en/password-generator/',
    name: 'Password generator',
    summary: 'Random passwords, passphrases and PINs, as long as you choose.',
    keywords: 'generate secure strong key random security passphrase phrase pin diceware words',
  },
  pt: {
    path: '/pt/gerador-de-senhas/',
    name: 'Gerador de senhas',
    summary: 'Senhas, frases e PINs aleatórios, do tamanho que quiser.',
    keywords: 'senha gerar password segura forte aleatoria seguranca frase pin diceware palavras',
  },
  fr: {
    path: '/fr/generateur-mots-de-passe/',
    name: 'Générateur de mots de passe',
    summary: 'Des mots de passe, phrases et codes PIN aléatoires, de la longueur de votre choix.',
    keywords: 'generer password securise fort aleatoire cle securite phrase pin diceware mots',
  },
  de: {
    path: '/de/passwort-generator/',
    name: 'Passwort-Generator',
    summary: 'Zufällige Passwörter, Passphrasen und PINs in der Länge, die du wählst.',
    keywords: 'passwoerter kennwort erzeugen sicher stark zufall sicherheit passphrase pin diceware woerter',
  },
  it: {
    path: '/it/generatore-password/',
    name: 'Generatore di password',
    summary: 'Password, frasi e PIN casuali, della lunghezza che scegli.',
    keywords: 'generare chiave sicura forte casuale sicurezza frase pin diceware parole',
  },
};
