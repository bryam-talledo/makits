import { formatNumber, plural } from '../../shared/format';
import type { Localized } from '../../shared/i18n';
import type { Country } from './countries';
import type { FieldKey, Format } from './processor';

/** `column` es el nombre en el archivo: sin espacios ni tildes, para usarlo en código y SQL. El del documento está en countries.ts. */
type Fields = Record<Exclude<FieldKey, 'dni'>, { label: string; column: string }>;

const esFields: Fields = {
  id: { label: 'ID', column: 'id' },
  nombres: { label: 'Nombres', column: 'nombres' },
  apellidos: { label: 'Apellidos', column: 'apellidos' },
  correo: { label: 'Correo', column: 'correo' },
  celular: { label: 'Celular', column: 'celular' },
  fecha_nacimiento: { label: 'Fecha de nacimiento', column: 'fecha_nacimiento' },
  ciudad: { label: 'Ciudad', column: 'ciudad' },
};

const enFields: Fields = {
  id: { label: 'ID', column: 'id' },
  nombres: { label: 'First name', column: 'first_name' },
  apellidos: { label: 'Last name', column: 'last_name' },
  correo: { label: 'Email', column: 'email' },
  celular: { label: 'Phone', column: 'phone' },
  fecha_nacimiento: { label: 'Date of birth', column: 'birth_date' },
  ciudad: { label: 'City', column: 'city' },
};

const esFormats: Record<Format, string> = { csv: 'CSV', json: 'JSON', sql: 'Script SQL' };
const enFormats: Record<Format, string> = { csv: 'CSV', json: 'JSON', sql: 'SQL script' };

const esDownload: Record<Format, string> = { csv: 'Descargar CSV', json: 'Descargar JSON', sql: 'Descargar script SQL' };
const enDownload: Record<Format, string> = { csv: 'Download CSV', json: 'Download JSON', sql: 'Download SQL script' };

const esFormatHelp: Record<Format, string> = {
  csv: 'Para Excel, Google Sheets o importar en otro programa.',
  json: 'Para usarlo en código o simular la respuesta de una API.',
  sql: 'Para ejecutarlo en tu base de datos.',
};
const enFormatHelp: Record<Format, string> = {
  csv: 'For Excel, Google Sheets or importing into another program.',
  json: 'For using in code or faking an API response.',
  sql: 'For running in your database.',
};

const esCountries: Record<Country, string> = {
  PE: 'Perú', MX: 'México', ES: 'España', US: 'Estados Unidos', BR: 'Brasil', FR: 'Francia', DE: 'Alemania', IT: 'Italia',
};

const es = {
  formats: esFormats,
  formatHelp: esFormatHelp,
  fields: esFields,
  table: 'personas',
  fileName: 'datos-de-prueba',
  country: 'País',
  countries: esCountries,
  data: 'Datos',
  amount: 'Cantidad de personas',
  maximum: (max: number) => `Máximo ${formatNumber('es', max)}`,
  invalidAmount: (max: number) => `Escribe un número entero de 1 a ${formatNumber('es', max)}`,
  format: 'Descargar como',
  createTable: 'Crear también la tabla',
  download: esDownload,
  copiedStatus: 'Datos copiados',
  copyFailed: 'El navegador no permitió copiar. Usa el botón de descarga.',
  preview: 'Vista previa',
  regenerate: 'Generar otros',
  scroll: 'Desplázate dentro del cuadro para ver todo.',
  total: (count: number) => `${plural('es', count, 'persona', 'personas')} en total.`,
  chooseData: 'Elige al menos un dato para ver el resultado.',
  fixAmount: 'Corrige la cantidad para ver el resultado.',
  note: 'Son personas inventadas. Los correos no existen, pero un celular o un documento puede coincidir por azar con uno real: no llames ni envíes mensajes a esos números.',
};

const en: typeof es = {
  formats: enFormats,
  formatHelp: enFormatHelp,
  fields: enFields,
  table: 'people',
  fileName: 'test-data',
  country: 'Country',
  countries: { PE: 'Peru', MX: 'Mexico', ES: 'Spain', US: 'United States', BR: 'Brazil', FR: 'France', DE: 'Germany', IT: 'Italy' },
  data: 'Data',
  amount: 'Number of people',
  maximum: (max) => `Up to ${formatNumber('en', max)}`,
  invalidAmount: (max) => `Enter a whole number from 1 to ${formatNumber('en', max)}`,
  format: 'Download as',
  createTable: 'Create the table too',
  download: enDownload,
  copiedStatus: 'Data copied',
  copyFailed: 'The browser did not allow copying. Use the download button.',
  preview: 'Preview',
  regenerate: 'Generate new ones',
  scroll: 'Scroll inside the box to see everything.',
  total: (count) => `${plural('en', count, 'person', 'people')} in total.`,
  chooseData: 'Choose at least one type of data to see the result.',
  fixAmount: 'Correct the number to see the result.',
  note: 'These people are made up. The email addresses do not exist, but a phone or ID number may match a real one by chance: do not call or message those numbers.',
};

const pt: typeof es = {
  formats: { csv: 'CSV', json: 'JSON', sql: 'Script SQL' },
  formatHelp: {
    csv: 'Para Excel, Google Sheets ou importar em outro programa.',
    json: 'Para usar em código ou simular a resposta de uma API.',
    sql: 'Para executar no seu banco de dados.',
  },
  fields: {
    id: { label: 'ID', column: 'id' },
    nombres: { label: 'Nome', column: 'nome' },
    apellidos: { label: 'Sobrenome', column: 'sobrenome' },
    correo: { label: 'E-mail', column: 'email' },
    celular: { label: 'Celular', column: 'celular' },
    fecha_nacimiento: { label: 'Data de nascimento', column: 'data_nascimento' },
    ciudad: { label: 'Cidade', column: 'cidade' },
  },
  table: 'pessoas',
  fileName: 'dados-de-teste',
  country: 'País',
  countries: { PE: 'Peru', MX: 'México', ES: 'Espanha', US: 'Estados Unidos', BR: 'Brasil', FR: 'França', DE: 'Alemanha', IT: 'Itália' },
  data: 'Dados',
  amount: 'Quantidade de pessoas',
  maximum: (max) => `Máximo de ${formatNumber('pt', max)}`,
  invalidAmount: (max) => `Escreva um número inteiro de 1 a ${formatNumber('pt', max)}`,
  format: 'Baixar como',
  createTable: 'Criar também a tabela',
  download: { csv: 'Baixar CSV', json: 'Baixar JSON', sql: 'Baixar script SQL' },
  copiedStatus: 'Dados copiados',
  copyFailed: 'O navegador não permitiu copiar. Use o botão de download.',
  preview: 'Prévia',
  regenerate: 'Gerar outros',
  scroll: 'Role dentro do quadro para ver tudo.',
  total: (count) => `${plural('pt', count, 'pessoa', 'pessoas')} no total.`,
  chooseData: 'Escolha pelo menos um dado para ver o resultado.',
  fixAmount: 'Corrija a quantidade para ver o resultado.',
  note: 'São pessoas inventadas. Os e-mails não existem, mas um celular ou um documento pode coincidir por acaso com um real: não ligue nem envie mensagens a esses números.',
};

const fr: typeof es = {
  formats: { csv: 'CSV', json: 'JSON', sql: 'Script SQL' },
  formatHelp: {
    csv: 'Pour Excel, Google Sheets ou l’import dans un autre programme.',
    json: 'Pour l’utiliser dans du code ou simuler la réponse d’une API.',
    sql: 'Pour l’exécuter dans votre base de données.',
  },
  fields: {
    id: { label: 'ID', column: 'id' },
    nombres: { label: 'Prénom', column: 'prenom' },
    apellidos: { label: 'Nom', column: 'nom' },
    correo: { label: 'E-mail', column: 'email' },
    celular: { label: 'Téléphone', column: 'telephone' },
    fecha_nacimiento: { label: 'Date de naissance', column: 'date_naissance' },
    ciudad: { label: 'Ville', column: 'ville' },
  },
  table: 'personnes',
  fileName: 'donnees-de-test',
  country: 'Pays',
  countries: { PE: 'Pérou', MX: 'Mexique', ES: 'Espagne', US: 'États-Unis', BR: 'Brésil', FR: 'France', DE: 'Allemagne', IT: 'Italie' },
  data: 'Données',
  amount: 'Nombre de personnes',
  maximum: (max) => `Maximum ${formatNumber('fr', max)}`,
  invalidAmount: (max) => `Saisissez un nombre entier de 1 à ${formatNumber('fr', max)}`,
  format: 'Télécharger en',
  createTable: 'Créer aussi la table',
  download: { csv: 'Télécharger le CSV', json: 'Télécharger le JSON', sql: 'Télécharger le script SQL' },
  copiedStatus: 'Données copiées',
  copyFailed: 'Le navigateur n’a pas permis la copie. Utilisez le bouton de téléchargement.',
  preview: 'Aperçu',
  regenerate: 'En générer d’autres',
  scroll: 'Faites défiler dans le cadre pour tout voir.',
  total: (count) => `${plural('fr', count, 'personne', 'personnes')} au total.`,
  chooseData: 'Choisissez au moins une donnée pour voir le résultat.',
  fixAmount: 'Corrigez le nombre pour voir le résultat.',
  note: 'Ces personnes sont inventées. Les adresses e-mail n’existent pas, mais un téléphone ou un numéro d’identité peut correspondre par hasard à un vrai : n’appelez pas ces numéros et n’y envoyez pas de messages.',
};

const de: typeof es = {
  formats: { csv: 'CSV', json: 'JSON', sql: 'SQL-Skript' },
  formatHelp: {
    csv: 'Für Excel, Google Sheets oder den Import in ein anderes Programm.',
    json: 'Zur Verwendung im Code oder um die Antwort einer API nachzuahmen.',
    sql: 'Zum Ausführen in deiner Datenbank.',
  },
  fields: {
    id: { label: 'ID', column: 'id' },
    nombres: { label: 'Vorname', column: 'vorname' },
    apellidos: { label: 'Nachname', column: 'nachname' },
    correo: { label: 'E-Mail', column: 'email' },
    celular: { label: 'Telefon', column: 'telefon' },
    fecha_nacimiento: { label: 'Geburtsdatum', column: 'geburtsdatum' },
    ciudad: { label: 'Stadt', column: 'stadt' },
  },
  table: 'personen',
  fileName: 'testdaten',
  country: 'Land',
  countries: { PE: 'Peru', MX: 'Mexiko', ES: 'Spanien', US: 'USA', BR: 'Brasilien', FR: 'Frankreich', DE: 'Deutschland', IT: 'Italien' },
  data: 'Daten',
  amount: 'Anzahl der Personen',
  maximum: (max) => `Höchstens ${formatNumber('de', max)}`,
  invalidAmount: (max) => `Gib eine ganze Zahl von 1 bis ${formatNumber('de', max)} ein`,
  format: 'Herunterladen als',
  createTable: 'Auch die Tabelle erstellen',
  download: { csv: 'CSV herunterladen', json: 'JSON herunterladen', sql: 'SQL-Skript herunterladen' },
  copiedStatus: 'Daten kopiert',
  copyFailed: 'Der Browser hat das Kopieren nicht erlaubt. Nutze die Schaltfläche zum Herunterladen.',
  preview: 'Vorschau',
  regenerate: 'Neue erzeugen',
  scroll: 'Scrolle im Rahmen, um alles zu sehen.',
  total: (count) => `${plural('de', count, 'Person', 'Personen')} insgesamt.`,
  chooseData: 'Wähle mindestens eine Angabe, um das Ergebnis zu sehen.',
  fixAmount: 'Korrigiere die Anzahl, um das Ergebnis zu sehen.',
  note: 'Diese Personen sind erfunden. Die E-Mail-Adressen gibt es nicht, aber eine Telefon- oder Ausweisnummer kann zufällig echt sein: Ruf diese Nummern nicht an und schick keine Nachrichten dorthin.',
};

const it: typeof es = {
  formats: { csv: 'CSV', json: 'JSON', sql: 'Script SQL' },
  formatHelp: {
    csv: 'Per Excel, Google Sheets o da importare in un altro programma.',
    json: 'Da usare nel codice o per simulare la risposta di un’API.',
    sql: 'Da eseguire nel tuo database.',
  },
  fields: {
    id: { label: 'ID', column: 'id' },
    nombres: { label: 'Nome', column: 'nome' },
    apellidos: { label: 'Cognome', column: 'cognome' },
    correo: { label: 'E-mail', column: 'email' },
    celular: { label: 'Telefono', column: 'telefono' },
    fecha_nacimiento: { label: 'Data di nascita', column: 'data_nascita' },
    ciudad: { label: 'Città', column: 'citta' },
  },
  table: 'persone',
  fileName: 'dati-di-prova',
  country: 'Paese',
  countries: { PE: 'Perù', MX: 'Messico', ES: 'Spagna', US: 'Stati Uniti', BR: 'Brasile', FR: 'Francia', DE: 'Germania', IT: 'Italia' },
  data: 'Dati',
  amount: 'Numero di persone',
  maximum: (max) => `Massimo ${formatNumber('it', max)}`,
  invalidAmount: (max) => `Scrivi un numero intero da 1 a ${formatNumber('it', max)}`,
  format: 'Scarica come',
  createTable: 'Crea anche la tabella',
  download: { csv: 'Scarica CSV', json: 'Scarica JSON', sql: 'Scarica script SQL' },
  copiedStatus: 'Dati copiati',
  copyFailed: 'Il browser non ha permesso di copiare. Usa il pulsante per scaricare.',
  preview: 'Anteprima',
  regenerate: 'Genera altri',
  scroll: 'Scorri dentro il riquadro per vedere tutto.',
  total: (count) => `${plural('it', count, 'persona', 'persone')} in totale.`,
  chooseData: 'Scegli almeno un dato per vedere il risultato.',
  fixAmount: 'Correggi il numero per vedere il risultato.',
  note: 'Sono persone inventate. Le e-mail non esistono, ma un telefono o un documento potrebbe coincidere per caso con uno vero: non chiamare e non inviare messaggi a quei numeri.',
};

export const texts: Localized<typeof es> = { es, en, pt, fr, de, it };
