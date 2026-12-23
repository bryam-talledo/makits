import { UsersRound } from 'lucide-react';
import type { Tool } from '../../shared/tool';

export const testData: Tool = {
  category: 'data',
  icon: UsersRound,
  es: {
    path: '/datos-de-prueba/',
    name: 'Datos de prueba',
    summary: 'Personas ficticias para probar tus programas, en CSV, JSON o SQL.',
    keywords: 'generar falsos ficticios mock fake dummy nombres correos telefonos celular dni base de datos json csv sql script',
  },
  en: {
    path: '/en/test-data/',
    name: 'Test data',
    summary: 'Made-up people to try out your programs, as CSV, JSON or SQL.',
    keywords: 'generate mock fake dummy sample names emails phones database peru script',
  },
};
