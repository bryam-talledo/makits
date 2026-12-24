import { withoutAccents } from '../../shared/plain-text';
import { countryData, type Country } from './countries';

export interface Person {
  id: number;
  nombres: string;
  apellidos: string;
  correo: string;
  celular: string;
  /** El documento de identidad de su país. Se llama así porque con ese nombre se guardan los datos elegidos. */
  dni: string;
  fecha_nacimiento: string;
  ciudad: string;
  direccion: string;
  empresa: string;
  precio: number;
  estado: string;
  uuid: string;
}

export type FieldKey = keyof Person;
export type Format = 'csv' | 'json' | 'sql';

export const MAX_ROWS = 1000;

/** El orden de esta lista es el orden de las columnas. */
export const fieldKeys: FieldKey[] = [
  'id', 'nombres', 'apellidos', 'correo', 'celular', 'dni', 'fecha_nacimiento', 'ciudad',
  'direccion', 'empresa', 'precio', 'estado', 'uuid',
];

/** `name` es el nombre de la columna en el archivo; cambia con el idioma. */
export interface Column {
  key: FieldKey;
  name: string;
}

/**
 * Generador con semilla (mulberry32). Math.random no se puede repetir; este da
 * siempre la misma serie para la misma semilla. Gracias a eso, pedir más filas
 * conserva las que ya se veían, y las pruebas son estables.
 */
export function createRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Solo letras: sirve para el correo aunque el apellido lleve tildes. */
const plain = (text: string) => withoutAccents(text).toLowerCase().replace(/[^a-z]/g, '');

/** `statuses` son los valores de la columna «estado», en el idioma de quien los pide. */
export function generatePeople(count: number, seed: number, country: Country, statuses: readonly string[]): Person[] {
  const { firstNames, lastNames, surnames, cities, streets, address, company, phone, documentNumber } = countryData[country];
  const next = createRandom(seed);
  const integer = (min: number, max: number) => min + Math.floor(next() * (max - min + 1));
  const pick = <T>(list: readonly T[]): T => list[integer(0, list.length - 1)]!;
  const random = { integer, pick };

  /** Correo, celular y documento suelen ser únicos en una base de datos: aquí también. */
  const used = new Set<string>();
  const unique = (create: () => string) => {
    let value = create();
    while (used.has(value)) value = create();
    used.add(value);
    return value;
  };

  /** Versión 4: todo al azar menos la versión y la variante, que van fijas. */
  const uuid = () =>
    'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (place) => (place === 'x' ? integer(0, 15) : integer(8, 11)).toString(16));

  return Array.from({ length: count }, (_, index) => {
    const female = next() < 0.5;
    const names = firstNames[female ? 0 : 1];
    const firstName = pick(names);
    const second = next() < 0.4 ? pick(names) : firstName;
    const own = Array.from({ length: surnames }, () => pick(lastNames));
    const birthDate = new Date(Date.UTC(integer(1955, 2004), 0, integer(1, 365))).toISOString().slice(0, 10);
    const city = pick(cities);
    const user = `${plain(firstName)}.${plain(own[0]!)}`;
    let attempt = 0;
    const owner = pick(lastNames);
    return {
      id: index + 1,
      nombres: second === firstName ? firstName : `${firstName} ${second}`,
      apellidos: own.join(' '),
      // example.com está reservado para ejemplos (RFC 2606): nadie recibe esos correos.
      correo: unique(() => `${user}${attempt++ || ''}@example.com`),
      celular: unique(() => phone(random)),
      dni: unique(() => documentNumber(random, { female, firstName, lastNames: own, birthDate, city })),
      fecha_nacimiento: birthDate,
      ciudad: city,
      direccion: address(pick(streets), integer(1, 999)),
      empresa: company(owner, pick(lastNames.filter((name) => name !== owner))),
      precio: integer(100, 99_999) / 100,
      estado: pick(statuses),
      uuid: uuid(),
    };
  });
}

/** Un precio lleva siempre sus dos decimales; en JSON y SQL sigue siendo un número. */
export const cellText = (person: Person, key: FieldKey) => (key === 'precio' ? person.precio.toFixed(2) : person[key]);

const csvCell = (value: string | number) => {
  const text = String(value);
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};

const sqlValue = (value: string | number) =>
  typeof value === 'number' ? String(value) : `'${value.replaceAll("'", "''")}'`;

const sqlTypes = (country: Country): Record<FieldKey, string> => ({
  id: 'INTEGER PRIMARY KEY',
  nombres: 'VARCHAR(60)',
  apellidos: 'VARCHAR(60)',
  correo: 'VARCHAR(100)',
  // Texto, no número: un celular o un documento puede empezar por cero.
  celular: `VARCHAR(${countryData[country].phoneLength})`,
  dni: `CHAR(${countryData[country].document.length})`,
  fecha_nacimiento: 'DATE',
  ciudad: 'VARCHAR(40)',
  direccion: 'VARCHAR(100)',
  empresa: 'VARCHAR(100)',
  precio: 'DECIMAL(8, 2)',
  estado: 'VARCHAR(20)',
  uuid: 'CHAR(36)',
});

/** Con esto el script funciona solo, sin preparar antes la base de datos. */
export function createTable(columns: Column[], table: string, country: Country): string {
  const types = sqlTypes(country);
  return `CREATE TABLE ${table} (\n${columns.map(({ key, name }) => `  ${name} ${types[key]}`).join(',\n')}\n);`;
}

export function formatPeople(people: Person[], columns: Column[], format: Format, table: string): string {
  const names = columns.map(({ name }) => name);
  if (format === 'json') {
    const rows = people.map((person) => Object.fromEntries(columns.map(({ key, name }) => [name, person[key]])));
    return JSON.stringify(rows, null, 2);
  }
  if (format === 'csv') {
    const rows = people.map((person) => columns.map(({ key }) => cellText(person, key)));
    return [names, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n');
  }
  const values = people.map((person) => `  (${columns.map(({ key }) => sqlValue(person[key])).join(', ')})`);
  return `INSERT INTO ${table} (${names.join(', ')}) VALUES\n${values.join(',\n')};`;
}
