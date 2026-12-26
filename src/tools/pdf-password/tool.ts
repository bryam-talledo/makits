import { LockKeyhole } from 'lucide-preact';
import type { Tool } from '../../shared/tool';

export const pdfPassword: Tool = {
  id: 'pdf-password',
  category: 'pdf',
  icon: LockKeyhole,
  es: {
    path: '/es/contrasena-pdf/',
    name: 'Contraseña de PDF',
    title: 'Poner o quitar la contraseña de un PDF',
    summary: 'Ponle contraseña a un PDF, o quítasela si la conoces.',
    keywords: 'proteger bloquear desbloquear cifrar desproteger clave seguridad',
  },
  en: {
    path: '/pdf-password/',
    name: 'PDF password',
    title: 'Add or remove a PDF password',
    summary: 'Add a password to a PDF, or remove it if you know it.',
    keywords: 'protect lock unlock encrypt decrypt unprotect security',
  },
  pt: {
    path: '/pt/senha-pdf/',
    name: 'Senha de PDF',
    title: 'Colocar ou remover a senha de um PDF',
    summary: 'Coloque uma senha em um PDF, ou remova-a se você a souber.',
    keywords: 'proteger bloquear desbloquear criptografar desproteger seguranca',
  },
  fr: {
    path: '/fr/mot-de-passe-pdf/',
    name: 'Mot de passe de PDF',
    title: 'Ajouter ou supprimer le mot de passe d’un PDF',
    summary: 'Ajoutez un mot de passe à un PDF, ou supprimez-le si vous le connaissez.',
    keywords: 'proteger verrouiller deverrouiller chiffrer securite',
  },
  de: {
    path: '/de/pdf-passwort/',
    name: 'PDF-Passwort',
    title: 'PDF-Passwort hinzufügen oder entfernen',
    summary: 'Schütze ein PDF mit einem Passwort oder entferne es, wenn du es kennst.',
    keywords: 'schuetzen sperren entsperren verschluesseln entschluesseln sicherheit',
  },
  it: {
    path: '/it/password-pdf/',
    name: 'Password di PDF',
    title: 'Mettere o togliere la password di un PDF',
    summary: 'Metti una password a un PDF, o toglila se la conosci.',
    keywords: 'proteggere bloccare sbloccare cifrare sicurezza',
  },
};
