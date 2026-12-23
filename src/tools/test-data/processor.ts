import { withoutAccents } from '../../shared/plain-text';

export interface Person {
  id: number;
  nombres: string;
  apellidos: string;
  correo: string;
  celular: string;
  dni: string;
  fecha_nacimiento: string;
  ciudad: string;
}

export type FieldKey = keyof Person;
export type Format = 'csv' | 'json' | 'sql';

export const MAX_ROWS = 1000;

/** El orden de esta lista es el orden de las columnas. */
export const fieldKeys: FieldKey[] = [
  'id', 'nombres', 'apellidos', 'correo', 'celular', 'dni', 'fecha_nacimiento', 'ciudad',
];

/** `name` es el nombre de la columna en el archivo; cambia con el idioma. */
export interface Column {
  key: FieldKey;
  name: string;
}

/** Dos listas para que un segundo nombre combine con el primero. */
const FIRST_NAMES = [
  'Alejandra Beatriz Camila Carmen Claudia Diana Elena Fernanda Fiorella Gloria Inés Jimena Julia Karina Lucía María Micaela Milagros Paola Renata Rocío Rosa Sofía Teresa Valeria Ximena',
  'Andrés Ángel Bruno Carlos César Daniel Diego Emilio Gabriel Gonzalo Iván Joaquín Jorge José Luis Marco Mateo Nicolás Óscar Pedro Raúl Ricardo Santiago Víctor',
].map((names) => names.split(' '));

const LAST_NAMES =
  'Aguilar Alvarado Apaza Benavides Cáceres Calderón Campos Cárdenas Castillo Castro Chávez Choque Condori Córdova Cruz Díaz Espinoza Fernández Flores García Gonzales Guerrero Gutiérrez Herrera Huamán Lazo León López Mamani Medina Mendoza Morales Muñoz Núñez Ortiz Paredes Peña Pérez Quispe Ramírez Ramos Rivera Rojas Romero Ruiz Salazar Sánchez Silva Soto Torres Valdivia Vargas Vásquez Vega Yupanqui Zapata'.split(' ');

const CITIES = [
  'Arequipa', 'Ayacucho', 'Cajamarca', 'Chiclayo', 'Chimbote', 'Cusco', 'Huancayo', 'Huánuco', 'Huaraz', 'Ica',
  'Iquitos', 'Juliaca', 'Lima', 'Moquegua', 'Piura', 'Pucallpa', 'Puno', 'Tacna', 'Tarapoto', 'Trujillo', 'Tumbes',
];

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

const plain = (text: string) => withoutAccents(text).toLowerCase();

export function generatePeople(count: number, seed: number): Person[] {
  const random = createRandom(seed);
  const integer = (min: number, max: number) => min + Math.floor(random() * (max - min + 1));
  const pick = <T>(list: readonly T[]): T => list[integer(0, list.length - 1)]!;

  /** Correo, celular y DNI suelen ser únicos en una base de datos: aquí también. */
  const used = new Set<string>();
  const unique = (create: () => string) => {
    let value = create();
    while (used.has(value)) value = create();
    used.add(value);
    return value;
  };

  return Array.from({ length: count }, (_, index) => {
    const names = pick(FIRST_NAMES);
    const first = pick(names);
    const second = random() < 0.4 ? pick(names) : first;
    const lastName = pick(LAST_NAMES);
    const user = `${plain(first)}.${plain(lastName)}`;
    let attempt = 0;
    return {
      id: index + 1,
      nombres: second === first ? first : `${first} ${second}`,
      apellidos: `${lastName} ${pick(LAST_NAMES)}`,
      // example.com está reservado para ejemplos (RFC 2606): nadie recibe esos correos.
      correo: unique(() => `${user}${attempt++ || ''}@example.com`),
      celular: unique(() => `9${String(integer(0, 99_999_999)).padStart(8, '0')}`),
      dni: unique(() => String(integer(1_000_000, 79_999_999)).padStart(8, '0')),
      fecha_nacimiento: new Date(Date.UTC(integer(1955, 2004), 0, integer(1, 365))).toISOString().slice(0, 10),
      ciudad: pick(CITIES),
    };
  });
}

const csvCell = (value: string | number) => {
  const text = String(value);
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};

const sqlValue = (value: string | number) =>
  typeof value === 'number' ? String(value) : `'${value.replaceAll("'", "''")}'`;

const SQL_TYPES: Record<FieldKey, string> = {
  id: 'INTEGER PRIMARY KEY',
  nombres: 'VARCHAR(60)',
  apellidos: 'VARCHAR(60)',
  correo: 'VARCHAR(100)',
  celular: 'VARCHAR(9)',
  // Texto, no número: un DNI puede empezar por cero.
  dni: 'CHAR(8)',
  fecha_nacimiento: 'DATE',
  ciudad: 'VARCHAR(40)',
};

/** Con esto el script funciona solo, sin preparar antes la base de datos. */
export const createTable = (columns: Column[], table: string) =>
  `CREATE TABLE ${table} (\n${columns.map(({ key, name }) => `  ${name} ${SQL_TYPES[key]}`).join(',\n')}\n);`;

export function formatPeople(people: Person[], columns: Column[], format: Format, table: string): string {
  const names = columns.map(({ name }) => name);
  if (format === 'json') {
    const rows = people.map((person) => Object.fromEntries(columns.map(({ key, name }) => [name, person[key]])));
    return JSON.stringify(rows, null, 2);
  }
  const rows = people.map((person) => columns.map(({ key }) => person[key]));
  if (format === 'csv') {
    return [names, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n');
  }
  const values = rows.map((row) => `  (${row.map(sqlValue).join(', ')})`);
  return `INSERT INTO ${table} (${names.join(', ')}) VALUES\n${values.join(',\n')};`;
}
