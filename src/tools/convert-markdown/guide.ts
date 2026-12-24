import type { Guides } from '../../shared/guide';

export const guides: Guides = {
  es: {
    steps: [
      'Escribe o pega tu Markdown, o abre un archivo .md o .txt.',
      'Revisa la vista previa y corrige lo que haga falta.',
      'Guárdalo como PDF o cambia a HTML o texto sin formato para copiarlo o descargarlo.',
    ],
    sections: [
      {
        title: 'De Markdown a PDF',
        text: [
          'Al tocar «Guardar como PDF» se abre la ventana de imprimir de tu navegador: elige ahí «Guardar como PDF». El texto del PDF se puede seleccionar y buscar. Si sale la dirección de la página en los bordes, quita la opción «Encabezados y pies de página».',
        ],
      },
      {
        title: 'Qué Markdown entiende',
        text: [
          'Lo más usado: títulos, negritas, cursivas, listas, citas, código, enlaces e imágenes. También las tablas, las tareas y el tachado de GitHub, así que sirve para ver un README o los apuntes que te da una IA.',
          'Las notas al pie, los enlaces por referencia y el HTML escrito dentro del texto se dejan tal como están. En la vista previa, las imágenes de internet muestran solo su descripción, porque Makits no se conecta a otros sitios.',
        ],
      },
    ],
    questions: [
      { question: '¿Qué es un archivo .md?', answer: 'Un texto normal con símbolos sencillos para dar formato: # para un título, ** para negritas y - para una lista. Se abre con cualquier editor de texto.' },
      { question: '¿Cómo lo paso a Word?', answer: 'Descarga el HTML y ábrelo con Word o con Google Docs. Conserva los títulos, las listas y las tablas.' },
      { question: '¿Se sube mi documento?', answer: 'No. Se convierte en tu navegador, y ni el texto ni el nombre del archivo se guardan.' },
    ],
  },
  en: {
    steps: [
      'Type or paste your Markdown, or open a .md or .txt file.',
      'Check the preview and fix anything you need to.',
      'Save it as PDF, or switch to HTML or plain text to copy or download it.',
    ],
    sections: [
      {
        title: 'From Markdown to PDF',
        text: [
          'The PDF button opens your browser’s print window: choose “Save as PDF” there. You can select and search the text in the PDF. If the page address shows in the margins, turn off “Headers and footers”.',
        ],
      },
      {
        title: 'What Markdown it understands',
        text: [
          'The most common parts: headings, bold, italics, lists, quotes, code, links and images. It also reads GitHub’s tables, tasks and strikethrough, so it works for a README or the notes an AI gives you.',
          'Footnotes, reference links and HTML written inside the text are left as they are. In the preview, images from the internet only show their description, because Makits does not connect to other sites.',
        ],
      },
    ],
    questions: [
      { question: 'What is a .md file?', answer: 'Plain text with simple symbols for formatting: # for a heading, ** for bold and - for a list. Any text editor can open it.' },
      { question: 'How do I turn it into Word?', answer: 'Download the HTML and open it with Word or Google Docs. It keeps the headings, lists and tables.' },
      { question: 'Is my document uploaded?', answer: 'No. It is converted in your browser, and neither the text nor the file name is saved.' },
    ],
  },
};
