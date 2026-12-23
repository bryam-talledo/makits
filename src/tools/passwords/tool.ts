import { KeyRound } from 'lucide-react';
import type { Tool } from '../../shared/tool';

export const passwords: Tool = {
  id: 'passwords',
  category: 'utilities',
  icon: KeyRound,
  es: {
    path: '/generar-contrasenas/',
    name: 'Generar contraseñas',
    summary: 'Contraseñas al azar, con el largo y los caracteres que elijas.',
    keywords: 'clave claves password segura aleatoria generador seguridad',
  },
  en: {
    path: '/en/password-generator/',
    name: 'Password generator',
    summary: 'Random passwords, with the length and characters you choose.',
    keywords: 'generate secure strong key random security',
  },
  pt: {
    path: '/pt/gerador-de-senhas/',
    name: 'Gerador de senhas',
    summary: 'Senhas aleatórias, com o tamanho e os caracteres que quiser.',
    keywords: 'senha gerar password segura forte aleatoria seguranca',
  },
  fr: {
    path: '/fr/generateur-mots-de-passe/',
    name: 'Générateur de mots de passe',
    summary: 'Des mots de passe aléatoires, avec la longueur et les caractères de votre choix.',
    keywords: 'generer password securise fort aleatoire cle securite',
  },
  de: {
    path: '/de/passwort-generator/',
    name: 'Passwort-Generator',
    summary: 'Zufällige Passwörter mit der Länge und den Zeichen, die du wählst.',
    keywords: 'passwoerter kennwort erzeugen sicher stark zufall sicherheit',
  },
  it: {
    path: '/it/generatore-password/',
    name: 'Generatore di password',
    summary: 'Password casuali, con la lunghezza e i caratteri che scegli.',
    keywords: 'generare chiave sicura forte casuale sicurezza',
  },
};
