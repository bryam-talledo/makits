import type { Localized } from '../../shared/i18n';

const es = {
  protect: {
    label: 'Contraseña nueva',
    help: 'Guárdala bien: Makits no la recuerda y sin ella nadie podrá abrir el PDF, tampoco tú.',
    action: 'Proteger y descargar',
    done: 'PDF protegido',
    suffix: 'protegido',
  },
  unlock: {
    label: 'Contraseña del PDF',
    help: 'Este PDF está protegido. Con su contraseña puedes descargar una copia que se abra sin pedirla.',
    action: 'Quitar contraseña y descargar',
    done: 'PDF sin contraseña',
    suffix: 'sin-contrasena',
  },
  show: 'Mostrar la contraseña',
};

const en: typeof es = {
  protect: {
    label: 'New password',
    help: 'Keep it safe: Makits does not remember it, and without it nobody can open the PDF, not even you.',
    action: 'Protect and download',
    done: 'PDF protected',
    suffix: 'protected',
  },
  unlock: {
    label: 'PDF password',
    help: 'This PDF is protected. With its password you can download a copy that opens without asking for it.',
    action: 'Remove password and download',
    done: 'PDF without password',
    suffix: 'no-password',
  },
  show: 'Show the password',
};

const pt: typeof es = {
  protect: {
    label: 'Senha nova',
    help: 'Guarde-a bem: o Makits não a memoriza e sem ela ninguém poderá abrir o PDF, nem você.',
    action: 'Proteger e baixar',
    done: 'PDF protegido',
    suffix: 'protegido',
  },
  unlock: {
    label: 'Senha do PDF',
    help: 'Este PDF está protegido. Com a senha dele, você pode baixar uma cópia que abre sem pedi-la.',
    action: 'Remover senha e baixar',
    done: 'PDF sem senha',
    suffix: 'sem-senha',
  },
  show: 'Mostrar a senha',
};

const fr: typeof es = {
  protect: {
    label: 'Nouveau mot de passe',
    help: 'Gardez-le bien : Makits ne le retient pas et, sans lui, personne ne pourra ouvrir le PDF, pas même vous.',
    action: 'Protéger et télécharger',
    done: 'PDF protégé',
    suffix: 'protege',
  },
  unlock: {
    label: 'Mot de passe du PDF',
    help: 'Ce PDF est protégé. Avec son mot de passe, vous pouvez télécharger une copie qui s’ouvre sans le demander.',
    action: 'Supprimer le mot de passe et télécharger',
    done: 'PDF sans mot de passe',
    suffix: 'sans-mot-de-passe',
  },
  show: 'Afficher le mot de passe',
};

const de: typeof es = {
  protect: {
    label: 'Neues Passwort',
    help: 'Bewahre es gut auf: Makits merkt es sich nicht, und ohne es kann niemand das PDF öffnen, auch du nicht.',
    action: 'Schützen und herunterladen',
    done: 'PDF geschützt',
    suffix: 'geschuetzt',
  },
  unlock: {
    label: 'Passwort des PDFs',
    help: 'Dieses PDF ist geschützt. Mit seinem Passwort kannst du eine Kopie herunterladen, die sich ohne öffnen lässt.',
    action: 'Passwort entfernen und herunterladen',
    done: 'PDF ohne Passwort',
    suffix: 'ohne-passwort',
  },
  show: 'Passwort anzeigen',
};

const it: typeof es = {
  protect: {
    label: 'Nuova password',
    help: 'Conservala bene: Makits non la ricorda e senza di essa nessuno potrà aprire il PDF, nemmeno tu.',
    action: 'Proteggi e scarica',
    done: 'PDF protetto',
    suffix: 'protetto',
  },
  unlock: {
    label: 'Password del PDF',
    help: 'Questo PDF è protetto. Con la sua password puoi scaricare una copia che si apre senza chiederla.',
    action: 'Togli la password e scarica',
    done: 'PDF senza password',
    suffix: 'senza-password',
  },
  show: 'Mostra la password',
};

export const texts: Localized<typeof es> = { es, en, pt, fr, de, it };
