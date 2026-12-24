import { UsersRound } from 'lucide-react';
import type { Tool } from '../../shared/tool';

export const testData: Tool = {
  id: 'test-data',
  category: 'data',
  icon: UsersRound,
  es: {
    path: '/datos-de-prueba/',
    name: 'Datos de prueba',
    summary: 'Personas ficticias para probar tus programas, en CSV, JSON o SQL.',
    keywords: 'generar falsos ficticios mock fake dummy nombres correos telefonos celular dni curp cpf ssn paises peru mexico españa base de datos json csv sql script direccion empresa precio estado uuid',
  },
  en: {
    path: '/en/test-data/',
    name: 'Test data',
    summary: 'Made-up people to try out your programs, as CSV, JSON or SQL.',
    keywords: 'generate mock fake dummy sample names emails phones ssn id countries database script address company price status uuid',
  },
  pt: {
    path: '/pt/dados-de-teste/',
    name: 'Dados de teste',
    summary: 'Pessoas fictícias para testar seus programas, em CSV, JSON ou SQL.',
    keywords: 'gerar falsos ficticios mock fake dummy nomes emails telefones cpf paises brasil banco de dados script endereco empresa preco status uuid',
  },
  fr: {
    path: '/fr/donnees-de-test/',
    name: 'Données de test',
    summary: 'Des personnes fictives pour tester vos programmes, en CSV, JSON ou SQL.',
    keywords: 'generer fausses fictives mock fake dummy noms emails telephones cni pays france base de donnees script adresse entreprise prix statut uuid',
  },
  de: {
    path: '/de/testdaten/',
    name: 'Testdaten',
    summary: 'Erfundene Personen zum Testen deiner Programme, als CSV, JSON oder SQL.',
    keywords: 'erzeugen mock fake dummy namen emails telefonnummern personalausweis laender deutschland datenbank skript adresse firma preis status uuid',
  },
  it: {
    path: '/it/dati-di-prova/',
    name: 'Dati di prova',
    summary: 'Persone inventate per provare i tuoi programmi, in CSV, JSON o SQL.',
    keywords: 'generare falsi fittizi mock fake dummy nomi email telefoni documento paesi italia database script indirizzo azienda prezzo stato uuid',
  },
};
