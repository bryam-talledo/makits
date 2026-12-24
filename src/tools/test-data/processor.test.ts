import { DatabaseSync } from 'node:sqlite';
import { describe, expect, it } from 'vitest';
import { countries, countryData, type Country } from './countries';
import { createTable, fieldKeys, formatPeople, generatePeople, MAX_ROWS, type FieldKey, type Person } from './processor';

const STATUSES = ['activo', 'inactivo'];
const create = (count: number, seed: number, country: Country) => generatePeople(count, seed, country, STATUSES);
const columns = (keys: FieldKey[]) => keys.map((key) => ({ key, name: key }));

describe('generatePeople', () => {
  const people = create(MAX_ROWS, 7, 'PE');

  it('crea la cantidad pedida con ID consecutivos', () => {
    expect(people).toHaveLength(MAX_ROWS);
    expect(people.map((person) => person.id)).toEqual(people.map((_, index) => index + 1));
  });

  it('respeta el formato de cada dato', () => {
    for (const person of people) {
      expect(person.dni).toMatch(/^\d{8}$/);
      expect(person.celular).toMatch(/^9\d{8}$/);
      expect(person.correo).toMatch(/^[a-z]+\.[a-z]+\d*@example\.com$/);
      expect(person.fecha_nacimiento).toMatch(/^(19[5-9]\d|200[0-4])-\d{2}-\d{2}$/);
      expect(person.apellidos.split(' ')).toHaveLength(2);
    }
  });

  it.each(['correo', 'celular', 'dni'] as const)('no repite %s', (key) => {
    expect(new Set(people.map((person) => person[key])).size).toBe(MAX_ROWS);
  });

  it('repite los datos con la misma semilla y los cambia con otra', () => {
    expect(create(5, 7, 'PE')).toEqual(people.slice(0, 5));
    expect(create(5, 8, 'PE')).not.toEqual(people.slice(0, 5));
  });
});

/** Cómo es el celular y el documento de cada país. */
const shapes: Record<Country, [phone: RegExp, document: RegExp]> = {
  PE: [/^9\d{8}$/, /^\d{8}$/],
  MX: [/^(33|55|81)[1-9]\d{7}$/, /^[A-Z]{4}\d{6}[HM][A-Z]{2}[B-DF-HJ-NP-TV-Z]{3}[0-9A-J]\d$/],
  ES: [/^6\d{8}$/, /^\d{8}[A-Z]$/],
  US: [/^\d{3}55501\d{2}$/, /^9\d{2}-[0-4]\d-\d{4}$/],
  BR: [/^\d{2}9\d{8}$/, /^\d{3}\.\d{3}\.\d{3}-\d{2}$/],
  FR: [/^063998\d{4}$/, /^\d{12}$/],
  DE: [/^0\d{10}$/, /^[C-Z][0-9C-Z]{8}\d$/],
  IT: [/^3\d{9}$/, /^C[A-Z]\d{5}[A-Z]{2}$/],
};

describe.each(countries)('personas de %s', (country) => {
  const people = create(MAX_ROWS, 7, country);
  const { surnames, phoneLength, document, firstNames, lastNames, cities, streets } = countryData[country];

  it('tienen el celular, el documento y los apellidos de su país', () => {
    const [phone, id] = shapes[country];
    for (const person of people) {
      expect(person.celular).toMatch(phone);
      expect(person.celular).toHaveLength(phoneLength);
      expect(person.dni).toMatch(id);
      expect(person.dni).toHaveLength(document.length);
      expect(person.correo).toMatch(/^[a-z]+\.[a-z]+\d*@example\.com$/);
      expect(person.apellidos.split(' ')).toHaveLength(surnames);
    }
  });

  it('tienen dirección, empresa, precio, estado y UUID que caben en su columna', () => {
    for (const person of people) {
      expect(person.direccion).toMatch(/^(?=.*\p{L}{3})(?=.*\d)/u);
      expect(person.direccion.length).toBeLessThanOrEqual(100);
      const owners = lastNames.filter((name) => person.empresa.split(' ').includes(name));
      expect(owners, person.empresa).toHaveLength(2);
      expect(person.precio).toBeGreaterThanOrEqual(1);
      expect(person.precio).toBeLessThan(1000);
      expect(STATUSES).toContain(person.estado);
      expect(person.uuid).toMatch(/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/);
    }
    expect(new Set(people.map(({ uuid }) => uuid)).size).toBe(MAX_ROWS);
  });

  it('no repiten correo, celular ni documento', () => {
    for (const key of ['correo', 'celular', 'dni'] as const) expect(new Set(people.map((person) => person[key])).size).toBe(MAX_ROWS);
  });

  it('salen de listas sin repetidos', () => {
    for (const items of [...firstNames, lastNames, cities, streets]) expect(new Set(items).size).toBe(items.length);
  });
});

describe('documentos con cifra de control', () => {
  it('España: la letra sale del número', () => {
    // 12345678Z es el ejemplo clásico.
    const letter = (number: string) => 'TRWAGMYFPDXBNJZSQVHLCKE'[Number(number) % 23];
    expect(letter('12345678')).toBe('Z');
    for (const { dni } of create(50, 3, 'ES')) expect(dni[8]).toBe(letter(dni.slice(0, 8)));
  });

  it('Brasil: las dos últimas cifras cuadran', () => {
    const valid = (cpf: string) => {
      const digits = [...cpf.replace(/\D/g, '')].map(Number);
      return [9, 10].every((size) => ((digits.slice(0, size).reduce((sum, digit, index) => sum + digit * (size + 1 - index), 0) * 10) % 11) % 10 === digits[size]);
    };
    expect(valid('529.982.247-25')).toBe(true);
    expect(valid('529.982.247-26')).toBe(false);
    for (const { dni } of create(MAX_ROWS, 3, 'BR')) expect(valid(dni), dni).toBe(true);
  });

  it('Alemania: la última cifra cuadra', () => {
    const valid = (id: string) => [...id.slice(0, 9)].reduce((sum, item, index) => sum + Number.parseInt(item, 36) * [7, 3, 1][index % 3]!, 0) % 10 === Number(id[9]);
    // El de la muestra oficial.
    expect(valid('T220001293')).toBe(true);
    for (const { dni } of create(50, 3, 'DE')) expect(valid(dni), dni).toBe(true);
  });

  it('México: la CURP sale de los datos de la persona', () => {
    for (const { dni, nombres, apellidos, fecha_nacimiento } of create(MAX_ROWS, 3, 'MX')) {
      const initial = (text: string) => text.normalize('NFD')[0];
      const [father, mother] = apellidos.split(' ');
      expect([dni[0], dni[2], dni[3]]).toEqual([initial(father!), initial(mother!), initial(nombres)]);
      expect(dni.slice(4, 10)).toBe(fecha_nacimiento.slice(2).replaceAll('-', ''));
      expect(/[A-J]/.test(dni[16]!)).toBe(fecha_nacimiento >= '2000');
    }
  });
});

describe('formatPeople', () => {
  const person: Person = {
    id: 1,
    nombres: 'Ana "Anita"',
    apellidos: "O'Brien, Díaz",
    correo: 'ana@example.com',
    celular: '900000000',
    dni: '01234567',
    fecha_nacimiento: '1990-05-02',
    ciudad: 'Ica',
    direccion: 'Jr. Lima 7',
    empresa: 'Rojas y Díaz S.A.C.',
    precio: 12.5,
    estado: 'activo',
    uuid: '00000000-0000-4000-8000-000000000000',
  };

  it('CSV: escapa comillas y comas', () => {
    expect(formatPeople([person], columns(['nombres', 'apellidos', 'dni']), 'csv', 'personas')).toBe(
      'nombres,apellidos,dni\r\n"Ana ""Anita""","O\'Brien, Díaz",01234567',
    );
  });

  it('JSON: se puede volver a leer y conserva el cero inicial del DNI', () => {
    expect(JSON.parse(formatPeople([person], columns(fieldKeys), 'json', 'personas'))).toEqual([person]);
  });

  it('un precio lleva dos decimales en CSV y es un número en lo demás', () => {
    const price = columns(['precio']);
    expect(formatPeople([person], price, 'csv', 'personas')).toBe('precio\r\n12.50');
    expect(formatPeople([person], price, 'sql', 'personas')).toBe('INSERT INTO personas (precio) VALUES\n  (12.5);');
    expect(JSON.parse(formatPeople([person], price, 'json', 'personas'))).toEqual([{ precio: 12.5 }]);
  });

  it('usa los nombres de columna y de tabla que recibe', () => {
    expect(formatPeople([person], [{ key: 'ciudad', name: 'city' }], 'sql', 'people')).toBe(
      "INSERT INTO people (city) VALUES\n  ('Ica');",
    );
  });

  it('SQL: el script crea la tabla y sus datos en una base de datos vacía', () => {
    const database = new DatabaseSync(':memory:');
    const all = columns(fieldKeys);
    const people = create(MAX_ROWS, 7, 'PE');
    database.exec(`${createTable(all, 'personas', 'PE')}\n\n${formatPeople([person, ...people.slice(1)], all, 'sql', 'personas')}`);
    const rows = database.prepare('SELECT * FROM personas ORDER BY id').all();
    expect(rows).toHaveLength(MAX_ROWS);
    expect({ ...rows[0] }).toEqual(person);
  });

  it.each(countries)('SQL: la tabla de %s tiene sitio para sus datos', (country) => {
    const table = createTable(columns(fieldKeys), 'personas', country);
    const [person] = create(1, 7, country);
    expect(table).toContain(`celular VARCHAR(${person!.celular.length})`);
    expect(table).toContain(`dni CHAR(${person!.dni.length})`);
  });

  it('SQL: escapa apóstrofos y no pone comillas a los números', () => {
    expect(formatPeople([person], columns(['id', 'apellidos']), 'sql', 'personas')).toBe(
      "INSERT INTO personas (id, apellidos) VALUES\n  (1, 'O''Brien, Díaz');",
    );
  });
});
