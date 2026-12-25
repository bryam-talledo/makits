import { LoaderPinwheel } from 'lucide-preact';
import type { Tool } from '../../shared/tool';

export const wheel: Tool = {
  id: 'wheel',
  category: 'utilities',
  icon: LoaderPinwheel,
  es: {
    path: '/ruleta-para-decidir/',
    name: 'Ruleta para decidir',
    title: 'Ruleta aleatoria para decidir y sortear nombres',
    summary: 'Escribe las opciones, gira y deja que elija el azar.',
    keywords: 'azar aleatoria sorteo sortear rifa nombres turnos girar elegir opciones suerte random',
  },
  en: {
    path: '/en/decision-wheel/',
    name: 'Decision wheel',
    title: 'Decision wheel: spin to pick a random name or option',
    summary: 'Write your options, spin and let chance decide.',
    keywords: 'spin spinner random picker names raffle draw choose roulette turns luck',
  },
  pt: {
    path: '/pt/roleta-para-decidir/',
    name: 'Roleta para decidir',
    title: 'Roleta aleatória para decidir e sortear nomes',
    summary: 'Escreva as opções, gire e deixe a sorte escolher.',
    keywords: 'sorteio sortear acaso rifa nomes turnos girar escolher opcoes random',
  },
  fr: {
    path: '/fr/roue-aleatoire/',
    name: 'Roue aléatoire',
    title: 'Roue aléatoire pour décider ou tirer un nom au sort',
    summary: 'Écrivez vos options, lancez la roue et laissez faire le hasard.',
    keywords: 'tirage sort hasard decider choisir noms prenoms tourner roulette chance tours',
  },
  de: {
    path: '/de/gluecksrad/',
    name: 'Glücksrad',
    title: 'Glücksrad: Namen auslosen und zufällig entscheiden',
    summary: 'Optionen eingeben, drehen und den Zufall entscheiden lassen.',
    keywords: 'gluecksrad zufall zufallsrad auslosen losen verlosung namen entscheidung drehen reihenfolge roulette',
  },
  it: {
    path: '/it/ruota-per-decidere/',
    name: 'Ruota per decidere',
    title: 'Ruota casuale per decidere ed estrarre nomi',
    summary: 'Scrivi le opzioni, gira e lascia scegliere al caso.',
    keywords: 'sorteggio estrazione caso casuale nomi turni girare scegliere fortuna random roulette',
  },
};
