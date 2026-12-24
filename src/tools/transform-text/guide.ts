import type { Guides } from '../../shared/guide';

export const guides: Guides = {
  es: {
    steps: [
      'Escribe o pega tu texto.',
      'Elige si es para escribir o para programar, y el formato. Para escribir, también puedes limpiar los espacios y las líneas.',
      'Copia el resultado o descárgalo. Cambia mientras escribes.',
    ],
    sections: [
      {
        title: 'Formatos para programar',
        text: [
          'Cada línea se convierte en un nombre, sin tildes, signos ni espacios. Por ejemplo, «Fecha de nacimiento» queda así: fecha_de_nacimiento en snake_case, fechaDeNacimiento en camelCase, FechaDeNacimiento en PascalCase, fecha-de-nacimiento en kebab-case y FECHA_DE_NACIMIENTO en CONSTANT_CASE.',
          'También funciona al revés: si pegas nombres en camelCase, reconoce dónde empieza cada palabra y los pasa a otro formato. Con una lista de columnas, los cambias todos de una vez.',
        ],
      },
      {
        title: 'Limpiar una lista',
        text: [
          'Puedes ordenar las líneas de la A a la Z o al revés, quitar las repetidas y las vacías, y buscar y reemplazar un texto en todas. Lo que buscas se reemplaza primero, antes que los demás cambios.',
        ],
      },
    ],
    questions: [
      { question: '¿Cómo paso un texto de mayúsculas a minúsculas?', answer: 'Pégalo y elige «minúsculas». Si quieres que cada oración empiece con mayúscula, elige «Como una oración» y revisa los nombres propios, que también quedan en minúscula.' },
      { question: '¿Cuándo se usa snake_case y cuándo camelCase?', answer: 'Depende del lenguaje. Lo habitual es snake_case en Python y en columnas de bases de datos, camelCase en variables de JavaScript y Java, y PascalCase en nombres de clases.' },
      { question: '¿Se guarda lo que escribo?', answer: 'No. El texto se queda en esta página y se borra al cerrarla. Solo se recuerdan las opciones que elegiste.' },
    ],
  },
  en: {
    steps: [
      'Type or paste your text.',
      'Choose whether it is for writing or for coding, and the format. For writing, you can also clean up spaces and lines.',
      'Copy the result or download it. It changes as you type.',
    ],
    sections: [
      {
        title: 'Formats for code',
        text: [
          'Each line becomes one name, without accents, signs or spaces. For example, “Date of birth” becomes date_of_birth in snake_case, dateOfBirth in camelCase, DateOfBirth in PascalCase, date-of-birth in kebab-case and DATE_OF_BIRTH in CONSTANT_CASE.',
          'It also works the other way: if you paste names in camelCase, it finds where each word starts and turns them into another format. With a list of columns, you change them all at once.',
        ],
      },
      {
        title: 'Clean up a list',
        text: [
          'You can sort the lines from A to Z or the other way, remove repeated and empty ones, and find and replace a text in all of them. Find and replace runs first, before the other changes.',
        ],
      },
    ],
    questions: [
      { question: 'How do I change text from uppercase to lowercase?', answer: 'Paste it and choose “lowercase”. If you want each sentence to start with a capital, choose “Like a sentence” and check the proper names, which also become lowercase.' },
      { question: 'When do I use snake_case and when camelCase?', answer: 'It depends on the language. snake_case is common in Python and database columns, camelCase in JavaScript and Java variables, and PascalCase in class names.' },
      { question: 'Is what I type saved?', answer: 'No. The text stays on this page and is gone when you close it. Only the options you chose are remembered.' },
    ],
  },
};
