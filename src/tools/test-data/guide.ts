import type { Guides } from '../../shared/guide';

export const guides: Guides = {
  es: {
    steps: [
      'Elige el país y los datos que necesitas, como nombre, documento, celular o dirección.',
      'Escribe cuántas personas quieres, hasta 1000, y revisa la vista previa.',
      'Descarga el archivo en CSV, JSON o SQL, o cópialo.',
    ],
    sections: [
      {
        title: 'Datos que parecen de cada país',
        text: [
          'Hay ocho países: Perú, México, España, Estados Unidos, Brasil, Francia, Alemania e Italia. Cada uno usa sus propios nombres, ciudades, calles, forma de teléfono y documento: DNI en Perú y España, CURP en México, SSN en Estados Unidos, CPF en Brasil, CNI en Francia, Personalausweis en Alemania y CIE en Italia.',
          'La letra del DNI español y los caracteres de control de la CURP, el CPF y el Personalausweis están bien calculados. Así puedes probar también un formulario que los valida.',
        ],
      },
      {
        title: '¿CSV, JSON o SQL?',
        text: [
          'CSV sirve para Excel, Google Sheets o importar en otro programa. JSON, para usarlo en código o simular la respuesta de una API. SQL te da los INSERT listos para tu base de datos y, si quieres, también el CREATE TABLE con el tipo de cada columna.',
        ],
      },
    ],
    questions: [
      { question: '¿Son personas reales?', answer: 'No, todo se inventa en tu navegador. Los correos terminan en example.com, un dominio reservado para ejemplos. Un celular o un documento sí puede coincidir por azar con uno real: no llames ni envíes mensajes a esos números.' },
      { question: '¿Para qué sirve usar datos ficticios?', answer: 'Para llenar una base de datos, probar un formulario o mostrar una demo sin exponer los datos de clientes de verdad.' },
      { question: '¿Puedo generar solo un número de documento?', answer: 'Sí. Deja marcado solo el documento y elige cuántos quieres.' },
    ],
  },
  en: {
    steps: [
      'Choose the country and the data you need, such as name, ID, phone or address.',
      'Type how many people you want, up to 1000, and check the preview.',
      'Download the file as CSV, JSON or SQL, or copy it.',
    ],
    sections: [
      {
        title: 'Data that looks right for each country',
        text: [
          'There are eight countries: Peru, Mexico, Spain, the United States, Brazil, France, Germany and Italy. Each has its own names, cities, streets, phone format and ID: DNI in Peru and Spain, CURP in Mexico, SSN in the United States, CPF in Brazil, CNI in France, Personalausweis in Germany and CIE in Italy.',
          'The letter of the Spanish DNI and the check characters of the CURP, CPF and Personalausweis are calculated correctly, so you can also test a form that validates them.',
        ],
      },
      {
        title: 'CSV, JSON or SQL?',
        text: [
          'CSV works with Excel, Google Sheets or an import into another program. JSON is for using it in code or faking an API response. SQL gives you the INSERT statements for your database and, if you want, the CREATE TABLE with a type for each column.',
        ],
      },
    ],
    questions: [
      { question: 'Are these real people?', answer: 'No, everything is made up in your browser. Emails end in example.com, a domain reserved for examples. A phone or ID number can match a real one by chance: do not call or text those numbers.' },
      { question: 'Why use made-up data?', answer: 'To fill a database, test a form or show a demo without exposing the data of real customers.' },
      { question: 'Can I generate only an ID number?', answer: 'Yes. Leave only the ID selected and choose how many you want.' },
    ],
  },
};
