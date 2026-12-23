import type { Localized } from '../../shared/i18n';

/** Palabras que unen a las demás y salen en cualquier texto: contarlas no dice de qué trata. */
const lists: Localized<string> = {
  es: 'a al algo algunas algunos ante antes aquel aquella aquellas aquellos aquí así aun aunque bien cada como con contra cual cuales cualquier cuando de del desde donde dos e el él ella ellas ello ellos en entre era eran eres es esa esas ese eso esos esta está están estas este esto estos estoy fue fueron ha había han has hasta hay he la las le les lo los más me mi mí mis mucho muy nada ni no nos nosotros o os otra otras otro otros para pero poco por porque pues que qué quien quienes se sea ser si sí sido sin sino sobre solo sólo son soy su sus también tan tanto te tiene tienen todo toda todas todos tu tú tus un una unas uno unos usted ustedes y ya yo',
  en: "a about after all also am an and any are as at be because been before being but by can could did do does don't each for from had has have he her here him his how i if in into is isn't it it's its just may me might more most much must my no nor not of on one only or other our out over s she should so some such than that that's the their them then there these they this those through to too under up us very was we were what when where which while who why will with would you your",
  pt: 'a à ao aos aquela aquelas aquele aqueles aqui as às até cada com como da das de dela dele deles depois do dos e é ela elas ele eles em entre era eram essa essas esse esses esta está estão estas este estes eu foi foram há isso isto já lhe mais mas me mesmo meu minha muito na não nas nem no nos nós num numa o os ou para pela pelas pelo pelos por porque qual quando que quem são se sem ser seu seus só sua suas também te tem têm toda todas todo todos tu um uma umas uns você vocês',
  fr: "a à ai ainsi alors au aucun aussi autre autres aux avec avoir c'est car ce cela ces cet cette ceux chaque comme dans de des donc dont du elle elles en encore entre est et été être eu eux fait il ils je la là le les leur leurs lui mais me même mes moi mon ne ni nos notre nous on ont ou où par pas peut plus pour quand que quel quelle qui sa sans se ses si son sont sous sur ta te tes toi ton tous tout toute toutes très tu un une vos votre vous y",
  de: 'aber alle allem allen aller alles als also am an auch auf aus bei beim bin bis bist da damit dann das dass dein deine dem den denn der des die dies diese diesem diesen dieser dieses doch dort du durch ein eine einem einen einer eines er es etwas euch für gegen hab habe haben hat hatte hatten hier ich ihm ihn ihnen ihr ihre ihrem ihren ihrer im in ins ist ja jede jeden jeder jetzt kann kein keine können man mehr mein meine mich mir mit muss nach nicht nichts noch nun nur ob oder ohne schon sehr sein seine seinem seinen seiner sich sie sind so über um und uns unser unter vom von vor war waren warum was weil wenn wer werden wie wieder will wir wird wo wurde wurden zu zum zur zwischen',
  it: "a ad agli ai al alla alle allo anche ancora c'è che chi ci come con cosa così cui da dagli dai dal dalla dalle dei degli del della delle dello di dopo dove e è ed era erano essere fa fra gli ha hai hanno ho i il in io la le lei li lo loro lui ma me mi mia mio molto ne negli nei nel nella nelle nello no noi non nostra nostro o ogni per perché più poi può qua quale quando quanto quella quelle quelli quello questa queste questi questo qui se sei senza si sì sia solo sono sta su sua sue sugli sui sul sulla sulle suo suoi te ti tra tu tua tuo tutta tutte tutti tutto un una uno vi voi",
};

const commonWords = Object.values(lists).map((words) => new Set(words.split(' ')));

/** En francés e italiano el artículo se pega a la palabra: «l’homme», «dell’acqua». */
const ELISION = /^(?:[cdjlmnst]|qu|un|all|dall|dell|nell|sull)'(?=\p{L}{2})/iu;

/**
 * Las palabras comunes del idioma del texto, que puede no ser el de la página.
 * Es el de la lista con más apariciones. Mezclar las seis quitaría palabras de
 * más: «son» es común en español, pero en inglés es «hijo».
 */
export function commonWordsOf(counts: Map<string, number>): Set<string> {
  const hits = (words: Set<string>) => {
    let total = 0;
    for (const word of words) total += counts.get(word) ?? 0;
    return total;
  };
  return commonWords.reduce((best, words) => (hits(words) > hits(best) ? words : best));
}

export const withoutElision = (word: string) => word.replace(ELISION, '');
