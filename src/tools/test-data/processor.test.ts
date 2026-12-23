import { DatabaseSync } from 'node:sqlite';
import { describe, expect, it } from 'vitest';
import { createTable, fieldKeys, formatPeople, generatePeople, MAX_ROWS, type FieldKey, type Person } from './processor';

const columns = (keys: FieldKey[]) => keys.map((key) => ({ key, name: key }));

describe('generatePeople', () => {
  const people = generatePeople(MAX_ROWS, 7);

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
    expect(generatePeople(5, 7)).toEqual(people.slice(0, 5));
    expect(generatePeople(5, 8)).not.toEqual(people.slice(0, 5));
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
  };

  it('CSV: escapa comillas y comas', () => {
    expect(formatPeople([person], columns(['nombres', 'apellidos', 'dni']), 'csv', 'personas')).toBe(
      'nombres,apellidos,dni\r\n"Ana ""Anita""","O\'Brien, Díaz",01234567',
    );
  });

  it('JSON: se puede volver a leer y conserva el cero inicial del DNI', () => {
    expect(JSON.parse(formatPeople([person], columns(fieldKeys), 'json', 'personas'))).toEqual([person]);
  });

  it('usa los nombres de columna y de tabla que recibe', () => {
    expect(formatPeople([person], [{ key: 'ciudad', name: 'city' }], 'sql', 'people')).toBe(
      "INSERT INTO people (city) VALUES\n  ('Ica');",
    );
  });

  it('SQL: el script crea la tabla y sus datos en una base de datos vacía', () => {
    const database = new DatabaseSync(':memory:');
    const all = columns(fieldKeys);
    const people = generatePeople(MAX_ROWS, 7);
    database.exec(`${createTable(all, 'personas')}\n\n${formatPeople([person, ...people.slice(1)], all, 'sql', 'personas')}`);
    const rows = database.prepare('SELECT * FROM personas ORDER BY id').all();
    expect(rows).toHaveLength(MAX_ROWS);
    expect({ ...rows[0] }).toEqual(person);
  });

  it('SQL: escapa apóstrofos y no pone comillas a los números', () => {
    expect(formatPeople([person], columns(['id', 'apellidos']), 'sql', 'personas')).toBe(
      "INSERT INTO personas (id, apellidos) VALUES\n  (1, 'O''Brien, Díaz');",
    );
  });
});
