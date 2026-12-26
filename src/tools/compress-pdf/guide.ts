import type { Guides } from '../../shared/guide';

export const guides: Guides = {
  es: {
    steps: [
      'Elige el PDF que pesa demasiado.',
      'Compara los tres niveles: verás cuánto pesaría el archivo con cada uno.',
      'Descarga el que te convenga. El original se queda como estaba.',
    ],
    sections: [
      {
        title: 'Por qué un PDF pesa tanto',
        text: [
          'Casi siempre es por las imágenes. Al escanear, cada hoja se guarda como una foto grande, y un documento de pocas páginas puede ocupar muchos megas. Un PDF hecho en un procesador de texto, en cambio, suele pesar poco y hay poco que reducir.',
        ],
      },
      {
        title: 'Qué nivel elegir',
        text: [
          'El nivel medio va bien para enviar por correo o leer en pantalla. Si vas a imprimir, usa el más suave. El más fuerte sirve cuando una web te pide un peso máximo, pero mira antes que se lean las letras pequeñas.',
          'Solo cambian las imágenes. El texto que se puede seleccionar sigue nítido. En un documento escaneado, las letras son parte de la foto, así que ahí sí se nota un nivel fuerte.',
        ],
      },
    ],
    questions: [
      { question: '¿Por qué mi PDF casi no baja de peso?', answer: 'Porque no tiene imágenes grandes o ya venían comprimidas. Si no baja lo suficiente, Makits te lo dice en vez de darte una copia peor.' },
      { question: '¿Puedo pedir un peso exacto, como 1 MB?', answer: 'No, pero ves el peso de cada nivel antes de descargar. Si ninguno alcanza, separa el documento en partes con «Separar PDF».' },
      { question: '¿Se sube mi PDF para comprimirlo?', answer: 'No. Lo comprime tu propio equipo dentro del navegador. Por eso uno muy grande puede tardar un poco, sobre todo en el celular.' },
    ],
  },
  en: {
    steps: [
      'Choose the PDF that is too large.',
      'Compare the three levels: you will see how large the file would be with each one.',
      'Download the one that suits you. The original stays as it was.',
    ],
    sections: [
      {
        title: 'Why a PDF gets so large',
        text: [
          'It is almost always the images. When you scan, each sheet is saved as a large photo, and a document of a few pages can take up many megabytes. A PDF made in a word processor, on the other hand, is usually small and there is little to reduce.',
        ],
      },
      {
        title: 'Which level to choose',
        text: [
          'The medium level works well for sending by email or reading on screen. If you are going to print, use the lightest one. The strongest is for when a website asks for a maximum size, but check first that the small print can be read.',
          'Only the images change. Text you can select stays sharp. In a scanned document the letters are part of the photo, so a strong level does show there.',
        ],
      },
    ],
    questions: [
      { question: 'Why does my PDF hardly get smaller?', answer: 'Because it has no large images, or they were already compressed. If it does not shrink enough, Makits tells you instead of giving you a worse copy.' },
      { question: 'Can I ask for an exact size, such as 1 MB?', answer: 'No, but you see the size of each level before you download. If none is small enough, divide the document into parts with “Split PDF”.' },
      { question: 'Is my PDF uploaded to compress it?', answer: 'No. Your own device compresses it inside the browser. That is why a very large one can take a while, above all on a phone.' },
    ],
  },
};
