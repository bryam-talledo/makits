import type { Guides } from '../../shared/guide';

export const guides: Guides = {
  es: {
    steps: [
      'Abre el PDF y dibuja tu firma con el dedo o el ratón, o usa una foto de tu firma en papel.',
      'Arrástrala hasta su sitio y ajusta el tamaño. También puedes añadir textos y la fecha.',
      'Pulsa «Firmar y descargar» para guardar una copia firmada.',
    ],
    sections: [
      {
        title: 'Firmar sin imprimir ni escanear',
        text: [
          'Es lo mismo que firmar en papel y volver a escanear, pero sin perder calidad ni gastar tinta. Si usas una foto, hazla sobre papel blanco y con buena luz: Makits quita el fondo y deja solo la tinta.',
          'El documento y tu firma se quedan en tu navegador. No se envían, y Makits no guarda la firma: la próxima vez la dibujas de nuevo.',
        ],
      },
      {
        title: 'No es una firma digital con certificado',
        text: [
          'Lo que se añade es la imagen de tu firma, como en papel. Una firma digital usa un certificado que demuestra quién firmó y si el archivo cambió después. Algunos trámites la exigen: ante la duda, pregunta a quien te pidió el documento.',
        ],
      },
    ],
    questions: [
      { question: '¿Puedo firmar todas las páginas de una vez?', answer: 'Sí. Coloca la firma en una y marca «Poner en todas las páginas, en el mismo sitio».' },
      { question: '¿Sirve para rellenar un formulario?', answer: 'Sí. Con «Solo poner texto o fecha» escribes encima de la página, aunque el PDF no tenga campos para rellenar, y no hace falta firmar.' },
      { question: '¿Qué pasa si el PDF ya tiene una firma digital?', answer: 'Esa firma deja de ser válida, porque el archivo cambia. Makits te avisa al abrirlo. En ese caso, firma con el programa que usa certificados.' },
    ],
  },
  en: {
    steps: [
      'Open the PDF and draw your signature with your finger or mouse, or use a photo of it on paper.',
      'Drag it into place and adjust the size. You can also add text and the date.',
      'Press “Sign and download” to save a signed copy.',
    ],
    sections: [
      {
        title: 'Sign without printing or scanning',
        text: [
          'It is the same as signing on paper and scanning it again, but with no loss of quality and no ink. If you use a photo, take it on white paper in good light: Makits removes the background and leaves only the ink.',
          'The document and your signature stay in your browser. They are not sent, and Makits does not keep the signature: next time you draw it again.',
        ],
      },
      {
        title: 'It is not a digital signature with a certificate',
        text: [
          'What you add is the image of your signature, as on paper. A digital signature uses a certificate that proves who signed and whether the file changed afterwards. Some procedures require one: if in doubt, ask whoever requested the document.',
        ],
      },
    ],
    questions: [
      { question: 'Can I sign every page at once?', answer: 'Yes. Place the signature on one page and tick “Put it on every page, in the same place”.' },
      { question: 'Can I use it to fill in a form?', answer: 'Yes. With “Just add text or a date” you write on top of the page, even if the PDF has no fields to fill in, and you do not need to sign.' },
      { question: 'What if the PDF already has a digital signature?', answer: 'That signature stops being valid, because the file changes. Makits tells you when you open it. In that case, sign with the program that uses certificates.' },
    ],
  },
};
