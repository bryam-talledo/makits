import type { Localized } from '../shared/i18n';
import { texts as sharedTexts } from '../shared/texts';

const es = {
  path: sharedTexts.es.settingsPath,
  title: sharedTexts.es.settings,
  description: 'Elige la apariencia de Makits y revisa lo que recuerda en este navegador.',
  appearanceHelp: 'Con «Sistema», Makits cambia junto con tu equipo o tu navegador.',
  memory: 'Memoria',
  memoryHelp: 'Para que no empieces de cero, Makits recuerda en este navegador:',
  remembered: [
    'El modo claro u oscuro, si elegiste uno.',
    'Tus opciones en Generar contraseñas, Datos de prueba y Convertir colores.',
    'El historial de contraseñas, si está activado.',
    'Tus herramientas favoritas y las que usaste hace poco.',
  ],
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
  memoryHelp: 'So you do not start from scratch, Makits remembers in this browser:',
  remembered: [
    'Light or dark mode, if you chose one.',
    'Your options in Password generator, Test data and Color converter.',
    'The password history, if it is on.',
    'Your favorite tools and the ones you used recently.',
  ],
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
  memoryHelp: 'Para você não começar do zero, o Makits lembra neste navegador:',
  remembered: [
    'O modo claro ou escuro, se você escolheu um.',
    'Suas opções em Gerador de senhas, Dados de teste e Conversor de cores.',
    'O histórico de senhas, se estiver ativado.',
    'Suas ferramentas favoritas e as que você usou por último.',
  ],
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
  memoryHelp: 'Pour que vous ne repartiez pas de zéro, Makits retient dans ce navigateur :',
  remembered: [
    'Le mode clair ou sombre, si vous en avez choisi un.',
    'Vos options dans Générateur de mots de passe, Données de test et Convertisseur de couleurs.',
    'L’historique des mots de passe, s’il est activé.',
    'Vos outils favoris et ceux que vous avez utilisés récemment.',
  ],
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
  memoryHelp: 'Damit du nicht von vorn anfangen musst, merkt sich Makits in diesem Browser:',
  remembered: [
    'Den hellen oder dunklen Modus, falls du einen gewählt hast.',
    'Deine Einstellungen in Passwort-Generator, Testdaten und Farben umrechnen.',
    'Den Passwortverlauf, falls er eingeschaltet ist.',
    'Deine Favoriten und die zuletzt verwendeten Werkzeuge.',
  ],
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
  memoryHelp: 'Per non farti ricominciare da zero, Makits ricorda in questo browser:',
  remembered: [
    'La modalità chiara o scura, se ne hai scelta una.',
    'Le tue opzioni in Generatore di password, Dati di prova e Convertire colori.',
    'La cronologia delle password, se è attiva.',
    'I tuoi strumenti preferiti e quelli usati di recente.',
  ],
  never: 'I tuoi testi e i tuoi file non vengono salvati. Niente di tutto questo esce dal tuo dispositivo.',
  clear: 'Cancella tutto ciò che è salvato',
  confirm: 'Tocca di nuovo per cancellare',
  cleared: 'Fatto: Makits non ricorda più nulla in questo browser.',
};

export const texts: Localized<typeof es> = { es, en, pt, fr, de, it };
