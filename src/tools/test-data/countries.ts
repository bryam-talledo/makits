import { withoutAccents } from '../../shared/plain-text';

/** Lo que cada país necesita del generador al azar. */
export interface Random {
  integer: (min: number, max: number) => number;
  pick: <T>(list: readonly T[]) => T;
}

/** Datos de la persona de los que puede depender su documento. */
interface Holder {
  female: boolean;
  firstName: string;
  lastNames: string[];
  /** Como 1990-05-02 */
  birthDate: string;
  city: string;
}

interface CountryData {
  /** Mujeres y hombres por separado, para que un segundo nombre combine con el primero. */
  firstNames: [female: string[], male: string[]];
  lastNames: string[];
  /** Cuántos apellidos se usan. */
  surnames: 1 | 2;
  cities: string[];
  /** Calles comunes, y cómo se escribe una con su número. */
  streets: string[];
  address: (street: string, number: number) => string;
  /** Un nombre de empresa hecho con dos apellidos. */
  company: (first: string, second: string) => string;
  /** Solo cifras, como se marca dentro del país. */
  phone: (random: Random) => string;
  phoneLength: number;
  /** Nombre del documento de identidad y cómo se escribe en un archivo. */
  document: { label: string; column: string; length: number };
  documentNumber: (random: Random, holder: Holder) => string;
}

const list = (text: string) => text.split(' ');
const digits = ({ integer }: Random, count: number) => Array.from({ length: count }, () => integer(0, 9)).join('');
const remainder = (number: string, weights: number[]) => [...number].reduce((sum, digit, index) => sum + Number(digit) * weights[index]!, 0) % 11;

/** CPF: nueve cifras y dos de control. */
function cpf(random: Random) {
  let number = digits(random, 9);
  for (const first of [10, 11]) {
    const rest = remainder(number, Array.from(number, (_, index) => first - index));
    number += rest < 2 ? 0 : 11 - rest;
  }
  return number.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
}

/** Documento alemán: las letras que podrían formar palabras no se usan, y la última cifra es de control. */
function personalausweis({ pick }: Random) {
  const letters = [...'CFGHJKLMNPRTVWXYZ'];
  const all = [...'0123456789', ...letters];
  const code = [pick(letters), ...Array.from({ length: 8 }, () => pick(all))];
  const sum = code.reduce((total, item, index) => total + Number.parseInt(item, 36) * [7, 3, 1][index % 3]!, 0);
  return `${code.join('')}${sum % 10}`;
}

/** Estado de cada ciudad, como se abrevia en la CURP. */
const MEXICAN_CITIES = {
  Cancún: 'QR', Chihuahua: 'CH', 'Ciudad de México': 'DF', Culiacán: 'SL', Guadalajara: 'JC', Hermosillo: 'SR', León: 'GT', Mérida: 'YN',
  Monterrey: 'NL', Morelia: 'MN', Oaxaca: 'OC', Puebla: 'PL', Querétaro: 'QT', Tijuana: 'BC', Toluca: 'MC', Veracruz: 'VZ',
};
const CURP_CHARACTERS = '0123456789ABCDEFGHIJKLMNÑOPQRSTUVWXYZ';
/** Combinaciones de nuestros nombres que formarían una palabra fea: la norma cambia su segunda letra por X. */
const RUDE = /^(?:CACA|CACO|CAGA|CAGO|CAKA|COGE|COGI|CULO|FETO|GUEI|GUEY|LOCA|LOCO|LOKA|LOKO|MAME|MAMO|MEAR|MEAS|MEON|MIAR|MION|MOCO|MULA|PEDA|PEDO|PENE|PITO|POPO|PUTA|PUTO|RATA|ROBA|ROBE|ROBO|RUIN|SENO|TETA|VACA|VAGA|VAGO)/;

/** CURP: sale del nombre, la fecha, el sexo y el estado, más un carácter al azar y uno de control. */
function curp({ integer, pick }: Random, { female, firstName, lastNames, birthDate, city }: Holder) {
  const plain = (text: string) => withoutAccents(text.toUpperCase().replaceAll('Ñ', 'X'));
  const [father, mother, name] = [lastNames[0]!, lastNames[1]!, firstName].map(plain) as [string, string, string];
  const vowel = father.slice(1).match(/[AEIOU]/)?.[0] ?? 'X';
  const consonants = [father, mother, name].map((text) => text.slice(1).match(/[^AEIOU]/)?.[0] ?? 'X').join('');
  const initials = `${father[0]}${vowel}${mother[0]}${name[0]}`.replace(RUDE, (word) => `${word[0]}X${word.slice(2)}`);
  // Quien nació desde 2000 lleva aquí una letra.
  const extra = birthDate < '2000' ? integer(0, 9) : pick([...'ABCDEFGHIJ']);
  const state = MEXICAN_CITIES[city as keyof typeof MEXICAN_CITIES];
  const code = `${initials}${birthDate.slice(2).replaceAll('-', '')}${female ? 'M' : 'H'}${state}${consonants}${extra}`;
  const sum = [...code].reduce((total, item, index) => total + CURP_CHARACTERS.indexOf(item) * (18 - index), 0);
  return `${code}${(10 - (sum % 10)) % 10}`;
}

/*
 * Estados Unidos, Francia y Alemania reservan teléfonos para la ficción: esos no son de nadie.
 * En los demás países no hay, así que un número puede coincidir con uno real.
 */
const data = {
  PE: {
    firstNames: [
      list('Alejandra Beatriz Camila Carmen Claudia Diana Elena Fernanda Fiorella Gloria Inés Jimena Julia Karina Lucía María Micaela Milagros Paola Renata Rocío Rosa Sofía Teresa Valeria Ximena'),
      list('Andrés Ángel Bruno Carlos César Daniel Diego Emilio Gabriel Gonzalo Iván Joaquín Jorge José Luis Marco Mateo Nicolás Óscar Pedro Raúl Ricardo Santiago Víctor'),
    ],
    lastNames: list('Aguilar Alvarado Apaza Benavides Cáceres Calderón Campos Cárdenas Castillo Castro Chávez Choque Condori Córdova Cruz Díaz Espinoza Fernández Flores García Gonzales Guerrero Gutiérrez Herrera Huamán Lazo León López Mamani Medina Mendoza Morales Muñoz Núñez Ortiz Paredes Peña Pérez Quispe Ramírez Ramos Rivera Rojas Romero Ruiz Salazar Sánchez Silva Soto Torres Valdivia Vargas Vásquez Vega Yupanqui Zapata'),
    surnames: 2,
    cities: list('Arequipa Ayacucho Cajamarca Chiclayo Chimbote Cusco Huancayo Huánuco Huaraz Ica Iquitos Juliaca Lima Moquegua Piura Pucallpa Puno Tacna Tarapoto Trujillo Tumbes'),
    streets: ['Av. Arequipa', 'Av. Bolognesi', 'Av. Grau', 'Av. La Marina', 'Av. Los Incas', 'Av. San Martín', 'Calle Las Flores', 'Calle Los Pinos', 'Jr. Ayacucho', 'Jr. Bolívar', 'Jr. Junín', 'Jr. Lima', 'Jr. Unión'],
    address: (street, number) => `${street} ${number}`,
    company: (first, second) => `${first} y ${second} S.A.C.`,
    phone: (random) => `9${digits(random, 8)}`,
    phoneLength: 9,
    document: { label: 'DNI', column: 'dni', length: 8 },
    documentNumber: ({ integer }) => String(integer(1_000_000, 79_999_999)).padStart(8, '0'),
  },
  MX: {
    firstNames: [
      list('Abril Adriana Alejandra Ana Brenda Daniela Fernanda Gabriela Guadalupe Itzel Jimena Leticia Mariana Montserrat Paola Regina Renata Sofía Valeria Ximena Yolanda'),
      list('Alejandro Arturo Carlos Diego Eduardo Emiliano Enrique Fernando Gerardo Héctor Javier Joaquín Leonardo Luis Miguel Óscar Rafael Ricardo Rodrigo Santiago Sergio'),
    ],
    lastNames: list('Aguilar Álvarez Castillo Chávez Contreras Cruz Domínguez Estrada Flores García Gómez González Guerrero Guzmán Hernández Herrera Jiménez Juárez López Martínez Medina Mendoza Morales Moreno Muñoz Ortega Ortiz Pérez Ramírez Ramos Reyes Rivera Rodríguez Romero Ruiz Salazar Sánchez Torres Vargas Vázquez'),
    surnames: 2,
    cities: Object.keys(MEXICAN_CITIES),
    streets: ['Av. Hidalgo', 'Av. Insurgentes', 'Av. Juárez', 'Av. Revolución', 'Av. Universidad', 'Calle 5 de Mayo', 'Calle Allende', 'Calle Independencia', 'Calle Madero', 'Calle Morelos', 'Calle Reforma', 'Calle Zaragoza'],
    address: (street, number) => `${street} ${number}`,
    company: (first, second) => `${first} y ${second} S.A. de C.V.`,
    phone: (random) => `${random.pick(['33', '55', '81'])}${random.integer(1, 9)}${digits(random, 7)}`,
    phoneLength: 10,
    document: { label: 'CURP', column: 'curp', length: 18 },
    documentNumber: curp,
  },
  ES: {
    firstNames: [
      list('Alba Ana Carla Carmen Cristina Elena Inés Irene Laura Lucía Marina Marta Noelia Nuria Paula Pilar Raquel Rocío Sara Silvia'),
      list('Adrián Alberto Álvaro Antonio Carlos David Diego Enrique Hugo Iván Javier Jorge Manuel Marcos Mario Pablo Raúl Rubén Sergio Víctor'),
    ],
    lastNames: list('Alonso Álvarez Blanco Castro Díaz Domínguez Fernández García Garrido Gil Gómez González Gutiérrez Hernández Iglesias Jiménez López Marín Martín Martínez Molina Moreno Muñoz Navarro Ortega Pérez Ramos Rodríguez Romero Rubio Ruiz Sánchez Sanz Serrano Suárez Torres Vázquez'),
    surnames: 2,
    cities: ['A Coruña', ...list('Alicante Barcelona Bilbao Cádiz Córdoba Gijón Granada Logroño Madrid Málaga Murcia Oviedo Palma Pamplona Salamanca Santander Sevilla Toledo Valencia Valladolid Vigo Zaragoza')],
    streets: ['Avenida de la Constitución', 'Calle Ancha', 'Calle de la Iglesia', 'Calle del Sol', 'Calle Mayor', 'Calle Nueva', 'Calle Real', 'Calle San Juan', 'Paseo de la Estación', 'Plaza de España', 'Ronda del Norte'],
    address: (street, number) => `${street}, ${number}`,
    company: (first, second) => `${first} y ${second} S.L.`,
    phone: (random) => `6${digits(random, 8)}`,
    phoneLength: 9,
    document: { label: 'DNI', column: 'dni', length: 9 },
    documentNumber: (random) => {
      const number = digits(random, 8);
      return `${number}${'TRWAGMYFPDXBNJZSQVHLCKE'[Number(number) % 23]}`;
    },
  },
  US: {
    firstNames: [
      list('Abigail Amanda Ashley Brianna Charlotte Chloe Danielle Emily Emma Grace Hannah Jessica Kayla Lauren Madison Megan Olivia Rachel Samantha Sarah'),
      list('Aaron Andrew Benjamin Brandon Christopher Daniel Ethan Jacob James Jason Joshua Justin Kevin Matthew Michael Nathan Ryan Samuel Tyler William'),
    ],
    lastNames: list('Adams Allen Anderson Baker Brown Campbell Carter Clark Collins Davis Evans Garcia Green Hall Harris Hill Jackson Johnson Jones King Lee Lewis Martin Miller Mitchell Moore Nelson Nguyen Parker Phillips Roberts Robinson Scott Smith Taylor Thomas Thompson Turner Walker White Williams Wilson Wright Young'),
    surnames: 1,
    cities: ['Atlanta', 'Austin', 'Boston', 'Charlotte', 'Chicago', 'Columbus', 'Dallas', 'Denver', 'Houston', 'Kansas City', 'Los Angeles', 'Miami', 'Minneapolis', 'Nashville', 'New York', 'Philadelphia', 'Phoenix', 'Portland', 'San Diego', 'Seattle'],
    streets: ['Cedar St', 'Elm St', 'Highland Ave', 'Lake Dr', 'Main St', 'Maple Ave', 'Oak St', 'Park Ave', 'Pine St', 'Ridge Rd', 'Sunset Blvd', 'Washington St'],
    address: (street, number) => `${number} ${street}`,
    company: (first, second) => `${first} & ${second} LLC`,
    // Del 555-0100 al 555-0199, en cualquier código de área.
    phone: (random) => `${random.pick(list('202 206 212 213 214 303 305 312 404 415 512 602 612 615 617 702 713 718 816 919'))}55501${digits(random, 2)}`,
    phoneLength: 10,
    document: { label: 'SSN', column: 'ssn', length: 11 },
    // Ninguno empieza por 9, y los del mismo formato para impuestos (ITIN) llevan 50 o más en el medio: estos no son de nadie.
    documentNumber: (random) => `9${digits(random, 2)}-${String(random.integer(1, 49)).padStart(2, '0')}-${String(random.integer(1, 9999)).padStart(4, '0')}`,
  },
  BR: {
    firstNames: [
      list('Aline Amanda Ana Beatriz Bianca Bruna Camila Carolina Fernanda Gabriela Isabela Juliana Larissa Letícia Luana Mariana Natália Patrícia Rafaela Vitória'),
      list('André Bruno Caio Carlos Diego Eduardo Felipe Fernando Gabriel Guilherme Gustavo João Leonardo Lucas Marcelo Matheus Pedro Rafael Thiago Vinícius'),
    ],
    lastNames: list('Almeida Alves Araújo Barbosa Batista Cardoso Carvalho Castro Cavalcante Costa Dias Fernandes Ferreira Freitas Gomes Lima Lopes Machado Marques Martins Melo Mendes Monteiro Moreira Nascimento Nunes Oliveira Pereira Pinto Ramos Ribeiro Rocha Rodrigues Santos Silva Soares Souza Teixeira Vieira'),
    surnames: 2,
    cities: ['Belém', 'Belo Horizonte', 'Brasília', 'Campinas', 'Curitiba', 'Florianópolis', 'Fortaleza', 'Goiânia', 'João Pessoa', 'Maceió', 'Manaus', 'Natal', 'Porto Alegre', 'Recife', 'Rio de Janeiro', 'Salvador', 'Santos', 'São Luís', 'São Paulo', 'Vitória'],
    streets: ['Avenida Brasil', 'Avenida Central', 'Avenida Getúlio Vargas', 'Rua da Paz', 'Rua das Flores', 'Rua do Comércio', 'Rua Quinze de Novembro', 'Rua Santos Dumont', 'Rua São João', 'Rua Sete de Setembro', 'Rua Tiradentes'],
    address: (street, number) => `${street}, ${number}`,
    company: (first, second) => `${first} e ${second} Ltda.`,
    phone: (random) => `${random.pick(list('11 21 31 41 48 51 61 71 81 85'))}9${digits(random, 8)}`,
    phoneLength: 11,
    document: { label: 'CPF', column: 'cpf', length: 14 },
    documentNumber: cpf,
  },
  FR: {
    firstNames: [
      list('Alice Amélie Aurélie Camille Céline Chloé Claire Élodie Émilie Emma Inès Jeanne Julie Léa Louise Manon Marie Mathilde Pauline Sophie'),
      list('Alexandre Antoine Arthur Baptiste Clément Étienne Florian François Gabriel Guillaume Hugo Jules Julien Léo Louis Lucas Mathieu Nicolas Théo Thomas'),
    ],
    lastNames: list('André Bernard Bertrand Blanc Bonnet Boyer Chevalier David Dubois Dupont Durand Faure Fontaine Fournier Garnier Gauthier Girard Guérin Henry Lambert Laurent Lefebvre Legrand Leroy Martin Mercier Michel Moreau Morel Petit Richard Robert Robin Rousseau Roux Simon Thomas Vincent'),
    surnames: 1,
    cities: ['Aix-en-Provence', 'Angers', 'Besançon', 'Bordeaux', 'Brest', 'Dijon', 'Grenoble', 'Le Havre', 'Lille', 'Limoges', 'Lyon', 'Marseille', 'Montpellier', 'Nancy', 'Nantes', 'Nice', 'Paris', 'Reims', 'Rennes', 'Strasbourg', 'Toulouse', 'Tours'],
    streets: ['avenue de la République', 'avenue Jean Jaurès', 'boulevard Gambetta', 'place du Marché', 'rue de l’Église', 'rue de la Gare', 'rue des Écoles', 'rue des Lilas', 'rue du Moulin', 'rue Pasteur', 'rue Victor Hugo'],
    address: (street, number) => `${number} ${street}`,
    company: (first, second) => `${first} et ${second} SARL`,
    // 06 39 98 está reservado para obras audiovisuales.
    phone: (random) => `063998${digits(random, 4)}`,
    phoneLength: 10,
    document: { label: 'CNI', column: 'cni', length: 12 },
    documentNumber: (random) => digits(random, 12),
  },
  DE: {
    firstNames: [
      list('Anja Anna Birgit Charlotte Clara Emma Franziska Hannah Ida Johanna Julia Katharina Laura Lena Leonie Marie Nele Sabine Sophie Stefanie'),
      list('Alexander Andreas Christian Daniel Elias Felix Finn Florian Jan Jonas Jürgen Leon Lukas Maximilian Moritz Niklas Paul Sebastian Stefan Tobias'),
    ],
    lastNames: list('Bauer Becker Braun Fischer Frank Günther Hartmann Hoffmann Huber Jung Kaiser Keller Klein Koch König Köhler Krause Krüger Lang Lehmann Maier Meyer Möller Müller Neumann Peters Richter Roth Schäfer Schmidt Schmitz Schneider Schröder Schulz Schwarz Vogel Wagner Walter Weber Werner Winkler Wolf Zimmermann'),
    surnames: 1,
    cities: list('Augsburg Berlin Bonn Bremen Dortmund Dresden Düsseldorf Erfurt Essen Frankfurt Freiburg Hamburg Hannover Heidelberg Kiel Köln Leipzig Mainz München Nürnberg Rostock Stuttgart'),
    streets: ['Ahornweg', 'Bahnhofstraße', 'Bergstraße', 'Birkenweg', 'Dorfstraße', 'Gartenstraße', 'Goethestraße', 'Hauptstraße', 'Kirchplatz', 'Lindenstraße', 'Mühlenweg', 'Schillerstraße', 'Schulstraße'],
    address: (street, number) => `${street} ${number}`,
    company: (first, second) => `${first} & ${second} GmbH`,
    // Los que la Bundesnetzagentur reserva para películas en Berlín, Fráncfort, Hamburgo, Colonia y Múnich.
    phone: (random) => `${random.pick(list('03023125 06990009 04066969 02214710 08999998'))}${digits(random, 3)}`,
    phoneLength: 11,
    document: { label: 'Personalausweis', column: 'personalausweis', length: 10 },
    documentNumber: personalausweis,
  },
  IT: {
    firstNames: [
      list('Alessia Alice Anna Beatrice Chiara Elena Elisa Federica Francesca Gaia Giorgia Giulia Ilaria Laura Martina Paola Sara Serena Silvia Valentina'),
      list('Alessandro Andrea Antonio Davide Edoardo Emanuele Fabio Federico Francesco Gabriele Giacomo Giovanni Lorenzo Luca Marco Matteo Nicola Paolo Riccardo Simone'),
    ],
    lastNames: list('Barbieri Bianchi Bruno Caruso Colombo Conti Costa Esposito Fabbri Ferrara Ferrari Fontana Gallo Galli Gatti Giordano Greco Leone Lombardi Longo Mancini Marchetti Mariani Marini Martinelli Moretti Rinaldi Ricci Rizzo Romano Rossi Russo Santoro Serra Villa Vitale'),
    surnames: 1,
    cities: ['Ancona', 'Bari', 'Bergamo', 'Bologna', 'Cagliari', 'Catania', 'Firenze', 'Genova', 'L’Aquila', 'Lecce', 'Milano', 'Modena', 'Napoli', 'Padova', 'Palermo', 'Parma', 'Perugia', 'Pisa', 'Roma', 'Torino', 'Trieste', 'Venezia', 'Verona'],
    streets: ['Corso Italia', 'Corso Vittorio Emanuele', 'Piazza Garibaldi', 'Via Dante', 'Via Garibaldi', 'Via Giuseppe Verdi', 'Via Mazzini', 'Via Milano', 'Via Roma', 'Viale della Repubblica', 'Viale Europa'],
    address: (street, number) => `${street}, ${number}`,
    company: (first, second) => `${first} e ${second} S.r.l.`,
    phone: (random) => `3${random.pick(['28', '33', '40', '47', '49'])}${digits(random, 7)}`,
    phoneLength: 10,
    document: { label: 'CIE', column: 'cie', length: 9 },
    // El documento electrónico: dos letras, cinco cifras y dos letras.
    documentNumber: (random) => {
      const letters = [...'ABCDEFGHJKLMNPRSTVWXYZ'];
      return `C${random.pick(letters)}${digits(random, 5)}${random.pick(letters)}${random.pick(letters)}`;
    },
  },
} satisfies Record<string, CountryData>;

export type Country = keyof typeof data;
export const countryData: Record<Country, CountryData> = data;
/** En el orden en que se ofrecen. */
export const countries = Object.keys(data) as Country[];
