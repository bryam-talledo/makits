import { Timer } from 'lucide-preact';
import type { Tool } from '../../shared/tool';

export const pomodoro: Tool = {
  id: 'pomodoro',
  category: 'utilities',
  icon: Timer,
  es: {
    path: '/es/temporizador-pomodoro/',
    name: 'Pomodoro',
    title: 'Temporizador Pomodoro online con escenas animadas',
    summary: 'Trabaja por bloques y descansa: cada bloque es un pastel, un viaje o un vuelo.',
    keywords: 'temporizador cronometro reloj cuenta regresiva alarma estudiar concentracion productividad descanso timer',
  },
  en: {
    path: '/pomodoro-timer/',
    name: 'Pomodoro',
    title: 'Online Pomodoro timer with animated scenes',
    summary: 'Work in blocks and take breaks: each block is a cake, a road trip or a flight.',
    keywords: 'timer countdown clock alarm study focus productivity break stopwatch',
  },
  pt: {
    path: '/pt/temporizador-pomodoro/',
    name: 'Pomodoro',
    title: 'Temporizador Pomodoro online com cenas animadas',
    summary: 'Trabalhe em blocos e faça pausas: cada bloco é um bolo, uma viagem ou um voo.',
    keywords: 'temporizador cronometro relogio contagem regressiva alarme estudar foco produtividade pausa timer',
  },
  fr: {
    path: '/fr/minuteur-pomodoro/',
    name: 'Pomodoro',
    title: 'Minuteur Pomodoro en ligne avec scènes animées',
    summary: 'Travaillez par blocs et faites des pauses : chaque bloc est un gâteau, un trajet ou un vol.',
    keywords: 'minuteur chronometre compte a rebours alarme etudier concentration productivite pause timer',
  },
  de: {
    path: '/de/pomodoro-timer/',
    name: 'Pomodoro',
    title: 'Pomodoro-Timer online mit animierten Szenen',
    summary: 'In Blöcken arbeiten und Pausen machen: Jeder Block ist ein Kuchen, eine Fahrt oder ein Flug.',
    keywords: 'timer countdown wecker uhr lernen fokus konzentration produktivitaet pause stoppuhr',
  },
  it: {
    path: '/it/timer-pomodoro/',
    name: 'Pomodoro',
    title: 'Timer Pomodoro online con scene animate',
    summary: 'Lavora a blocchi e fai pause: ogni blocco è una torta, un viaggio o un volo.',
    keywords: 'timer cronometro conto alla rovescia sveglia studiare concentrazione produttivita pausa',
  },
};
