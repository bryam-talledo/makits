import type { Localized } from '../shared/i18n';
import { texts as sharedTexts } from '../shared/texts';

const es = {
  path: sharedTexts.es.settingsPath,
  title: sharedTexts.es.settings,
  description: 'Elige la apariencia de Makits y revisa lo que recuerda en este navegador.',
  appearanceHelp: 'Con «Sistema», Makits cambia junto con tu equipo o tu navegador.',
  memory: 'Memoria',
  memoryHelp: 'Para que no empieces de cero, Makits guarda algunas cosas en este navegador. Ahora ocupan:',
  available: 'de los 5 MB que suele permitir el navegador.',
  stored: {
    options: 'Opciones de las herramientas',
    history: 'Historial de contraseñas',
    favorites: 'Favoritos',
    recents: 'Recientes',
    theme: 'Modo claro u oscuro',
  },
  nothing: 'Nada',
  never: 'Tus textos y tus archivos no se guardan. Nada de esto sale de tu dispositivo.',
  clear: 'Borrar todo lo guardado',
  confirm: 'Toca otra vez para borrar',
  cleared: 'Listo: Makits ya no recuerda nada en este navegador.',
};

const en: typeof es = {
  path: sharedTexts.en.settingsPath,
  title: sharedTexts.en.settings,
  description: 'Choose how Makits looks and check what it remembers in this browser.',
  appearanceHelp: 'With “System”, Makits changes along with your device or browser.',
  memory: 'Memory',
  memoryHelp: 'So you do not start from scratch, Makits keeps a few things in this browser. Right now they take up:',
  available: 'of the 5 MB a browser usually allows.',
  stored: {
    options: 'Tool options',
    history: 'Password history',
    favorites: 'Favorites',
    recents: 'Recent tools',
    theme: 'Light or dark mode',
  },
  nothing: 'Nothing',
  never: 'Your texts and files are not saved. None of this leaves your device.',
  clear: 'Delete everything saved',
  confirm: 'Tap again to delete',
  cleared: 'Done: Makits no longer remembers anything in this browser.',
};

const pt: typeof es = {
  path: sharedTexts.pt.settingsPath,
  title: sharedTexts.pt.settings,
  description: 'Escolha a aparência do Makits e veja o que ele lembra neste navegador.',
  appearanceHelp: 'Com “Sistema”, o Makits muda junto com seu dispositivo ou navegador.',
  memory: 'Memória',
  memoryHelp: 'Para você não começar do zero, o Makits guarda algumas coisas neste navegador. Agora elas ocupam:',
  available: 'dos 5 MB que o navegador costuma permitir.',
  stored: {
    options: 'Opções das ferramentas',
    history: 'Histórico de senhas',
    favorites: 'Favoritas',
    recents: 'Recentes',
    theme: 'Modo claro ou escuro',
  },
  nothing: 'Nada',
  never: 'Seus textos e arquivos não são guardados. Nada disso sai do seu dispositivo.',
  clear: 'Apagar tudo o que foi guardado',
  confirm: 'Toque de novo para apagar',
  cleared: 'Pronto: o Makits não lembra mais nada neste navegador.',
};

const fr: typeof es = {
  path: sharedTexts.fr.settingsPath,
  title: sharedTexts.fr.settings,
  description: 'Choisissez l’apparence de Makits et voyez ce qu’il retient dans ce navigateur.',
  appearanceHelp: 'Avec « Système », Makits suit le réglage de votre appareil ou de votre navigateur.',
  memory: 'Mémoire',
  memoryHelp: 'Pour que vous ne repartiez pas de zéro, Makits garde quelques éléments dans ce navigateur. Ils occupent actuellement :',
  available: 'sur les 5 Mo que le navigateur autorise d’habitude.',
  stored: {
    options: 'Options des outils',
    history: 'Historique des mots de passe',
    favorites: 'Favoris',
    recents: 'Récents',
    theme: 'Mode clair ou sombre',
  },
  nothing: 'Rien',
  never: 'Vos textes et vos fichiers ne sont pas conservés. Rien de tout cela ne quitte votre appareil.',
  clear: 'Effacer tout ce qui est enregistré',
  confirm: 'Touchez encore pour effacer',
  cleared: 'C’est fait : Makits ne retient plus rien dans ce navigateur.',
};

const de: typeof es = {
  path: sharedTexts.de.settingsPath,
  title: sharedTexts.de.settings,
  description: 'Wähle, wie Makits aussieht, und sieh nach, was es sich in diesem Browser merkt.',
  appearanceHelp: 'Mit „System“ richtet sich Makits nach deinem Gerät oder Browser.',
  memory: 'Speicher',
  memoryHelp: 'Damit du nicht von vorn anfangen musst, speichert Makits ein paar Dinge in diesem Browser. Sie belegen gerade:',
  available: 'von den 5 MB, die ein Browser meist erlaubt.',
  stored: {
    options: 'Einstellungen der Werkzeuge',
    history: 'Passwortverlauf',
    favorites: 'Favoriten',
    recents: 'Zuletzt verwendet',
    theme: 'Heller oder dunkler Modus',
  },
  nothing: 'Nichts',
  never: 'Deine Texte und Dateien werden nicht gespeichert. Nichts davon verlässt dein Gerät.',
  clear: 'Alles Gespeicherte löschen',
  confirm: 'Zum Löschen noch einmal tippen',
  cleared: 'Fertig: Makits merkt sich in diesem Browser nichts mehr.',
};

const it: typeof es = {
  path: sharedTexts.it.settingsPath,
  title: sharedTexts.it.settings,
  description: 'Scegli l’aspetto di Makits e controlla cosa ricorda in questo browser.',
  appearanceHelp: 'Con «Sistema», Makits cambia insieme al tuo dispositivo o browser.',
  memory: 'Memoria',
  memoryHelp: 'Per non farti ricominciare da zero, Makits conserva alcune cose in questo browser. Ora occupano:',
  available: 'dei 5 MB che il browser di solito permette.',
  stored: {
    options: 'Opzioni degli strumenti',
    history: 'Cronologia delle password',
    favorites: 'Preferiti',
    recents: 'Recenti',
    theme: 'Modalità chiara o scura',
  },
  nothing: 'Niente',
  never: 'I tuoi testi e i tuoi file non vengono salvati. Niente di tutto questo esce dal tuo dispositivo.',
  clear: 'Cancella tutto ciò che è salvato',
  confirm: 'Tocca di nuovo per cancellare',
  cleared: 'Fatto: Makits non ricorda più nulla in questo browser.',
};

export const texts: Localized<typeof es> = { es, en, pt, fr, de, it };
