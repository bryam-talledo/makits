import { KeyRound } from 'lucide-react';
import type { Tool } from '../../shared/tool';

export const passwords: Tool = {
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
};
