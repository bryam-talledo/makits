import type { Tool } from '../../shared/tool';
import Icon from './icon';

export const fingerChooser: Tool = {
  id: 'finger-chooser',
  category: 'utilities',
  icon: Icon,
  touchOnly: true,
  es: {
    path: '/es/elegir-con-el-dedo/',
    name: 'Elegir con el dedo',
    title: 'Elegir al azar con los dedos: un ganador o dos equipos',
    summary: 'Pongan un dedo cada uno y que elija el azar.',
    keywords: 'dedos finger chooser azar sorteo turnos quien empieza equipos grupo juego suerte',
  },
  en: {
    path: '/finger-chooser/',
    name: 'Finger chooser',
    title: 'Finger chooser: pick a random winner or two teams',
    summary: 'Everyone puts a finger down and chance picks.',
    keywords: 'fingers random picker who goes first teams group game turns luck',
  },
  pt: {
    path: '/pt/escolher-com-o-dedo/',
    name: 'Escolher com o dedo',
    title: 'Sortear com os dedos: um vencedor ou duas equipes',
    summary: 'Cada um põe um dedo e a sorte escolhe.',
    keywords: 'dedos finger chooser sorteio acaso turnos quem comeca equipes grupo jogo sorte',
  },
  fr: {
    path: '/fr/choisir-avec-le-doigt/',
    name: 'Choisir avec le doigt',
    title: 'Tirage au doigt : un gagnant ou deux équipes',
    summary: 'Chacun pose un doigt et le hasard choisit.',
    keywords: 'doigts finger chooser hasard tirage sort qui commence equipes groupe jeu chance',
  },
  de: {
    path: '/de/finger-auslosen/',
    name: 'Finger-Auslosung',
    title: 'Mit den Fingern auslosen: ein Gewinner oder zwei Teams',
    summary: 'Alle legen einen Finger auf, der Zufall wählt.',
    keywords: 'finger chooser zufall auslosen losen wer beginnt teams gruppe spiel reihenfolge',
  },
  it: {
    path: '/it/scegliere-con-il-dito/',
    name: 'Scegliere con il dito',
    title: 'Sorteggio con le dita: un vincitore o due squadre',
    summary: 'Ognuno posa un dito e il caso sceglie.',
    keywords: 'dita finger chooser caso sorteggio chi inizia squadre gruppo gioco turni fortuna',
  },
};
