import { KeyRound } from 'lucide-preact';
import type { Tool } from '../../shared/tool';

export const passwords: Tool = {
  id: 'passwords',
  category: 'utilities',
  icon: KeyRound,
  es: {
    path: '/es/generar-contrasenas/',
    name: 'Generar contraseñas',
    title: 'Generador de contraseñas, frases y PIN seguros',
    summary: 'Contraseñas, frases y PIN al azar, con el largo que elijas.',
    keywords: 'clave claves password segura aleatoria generador seguridad frase pin diceware palabras',
  },
  en: {
    path: '/password-generator/',
    name: 'Password generator',
    title: 'Secure password, passphrase and PIN generator',
    summary: 'Random passwords, passphrases and PINs, as long as you choose.',
    keywords: 'generate secure strong key random security passphrase phrase pin diceware words',
  },
  pt: {
    path: '/pt/gerador-de-senhas/',
    name: 'Gerador de senhas',
    title: 'Gerador de senhas, frases e PINs seguros',
    summary: 'Senhas, frases e PINs aleatórios, do tamanho que quiser.',
    keywords: 'senha gerar password segura forte aleatoria seguranca frase pin diceware palavras',
  },
  fr: {
    path: '/fr/generateur-mots-de-passe/',
    name: 'Générateur de mots de passe',
    title: 'Générateur de mots de passe, phrases et codes PIN',
    summary: 'Des mots de passe, phrases et codes PIN aléatoires, de la longueur de votre choix.',
    keywords: 'generer password securise fort aleatoire cle securite phrase pin diceware mots',
  },
  de: {
    path: '/de/passwort-generator/',
    name: 'Passwort-Generator',
    title: 'Generator für sichere Passwörter, Passphrasen und PINs',
    summary: 'Zufällige Passwörter, Passphrasen und PINs in der Länge, die du wählst.',
    keywords: 'passwoerter kennwort erzeugen sicher stark zufall sicherheit passphrase pin diceware woerter',
  },
  it: {
    path: '/it/generatore-password/',
    name: 'Generatore di password',
    title: 'Generatore di password, frasi e PIN sicuri',
    summary: 'Password, frasi e PIN casuali, della lunghezza che scegli.',
    keywords: 'generare chiave sicura forte casuale sicurezza frase pin diceware parole',
  },
};
