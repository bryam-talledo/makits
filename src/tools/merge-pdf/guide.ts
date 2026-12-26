import type { Guides } from '../../shared/guide';

export const guides: Guides = {
  es: {
    steps: [
      'Elige dos o más PDF, o arrástralos a la página.',
      'Ordénalos como quieras que salgan. Verás cuántas páginas tendrá el PDF final.',
      'Pulsa «Unir y descargar». Tus archivos originales no cambian.',
    ],
    sections: [
      {
        title: 'Tus documentos no salen de tu equipo',
        text: [
          'Lo que se suele unir es justo lo más privado: contratos, recibos, un documento de identidad. Aquí los PDF se juntan dentro de tu navegador y no se envían a ningún servidor. Puedes comprobarlo: abre esta página, corta internet y únelos.',
        ],
      },
      {
        title: 'Qué se conserva y qué no',
        text: [
          'Las páginas pasan tal cual, con su tamaño, su texto y sus imágenes, sin perder calidad. También siguen los enlaces a páginas web.',
          'En cambio, los enlaces que saltan a otra página del mismo PDF se quitan, y el archivo nuevo no lleva el título ni el autor de los originales. Si un PDF tiene firma digital o campos para rellenar, Makits te avisa antes de unirlo.',
        ],
      },
    ],
    questions: [
      { question: '¿Cuántos PDF puedo unir a la vez?', answer: 'No hay un número fijo. Depende de la memoria de tu equipo: si son muchos o muy pesados y falla, únelos por partes.' },
      { question: '¿Puedo unir solo algunas páginas?', answer: 'Aquí se une cada PDF completo. Saca antes las páginas que te sirven con «Separar PDF», o quita las que sobran al final con «Ordenar PDF».' },
      { question: '¿Y si uno tiene contraseña?', answer: 'Quítasela antes con «Contraseña de PDF». Necesitas saberla. Después ya puedes unirlo con los demás.' },
    ],
  },
  en: {
    steps: [
      'Choose two or more PDFs, or drag them onto the page.',
      'Put them in the order you want. You will see how many pages the final PDF will have.',
      'Press “Merge and download”. Your original files do not change.',
    ],
    sections: [
      {
        title: 'Your documents stay on your device',
        text: [
          'The files people merge are often the most private ones: contracts, receipts, an ID. Here the PDFs are joined inside your browser and are not sent to any server. You can check it: open this page, turn off the internet and merge them.',
        ],
      },
      {
        title: 'What is kept and what is not',
        text: [
          'Pages are copied as they are, with their size, text and images, and no loss of quality. Links to websites still work too.',
          'Links that jump to another page of the same PDF are removed, though, and the new file does not carry the title or author of the originals. If a PDF has a digital signature or fields to fill in, Makits tells you before you merge it.',
        ],
      },
    ],
    questions: [
      { question: 'How many PDFs can I merge at once?', answer: 'There is no fixed number. It depends on the memory of your device: if there are many or they are very large and it fails, merge them in parts.' },
      { question: 'Can I merge only some pages?', answer: 'This tool joins each PDF in full. Take out the pages you need first with “Split PDF”, or remove the extra ones at the end with “Organize PDF”.' },
      { question: 'What if one of them has a password?', answer: 'Remove it first with “PDF password”. You need to know it. Then you can merge that file with the others.' },
    ],
  },
};
