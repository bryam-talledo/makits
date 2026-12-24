import type { Guides } from '../../shared/guide';

export const guides: Guides = {
  es: {
    steps: [
      'Elige una o varias fotos JPG, PNG o WebP.',
      'Mira qué datos ocultos lleva cada una: el lugar, la fecha, la cámara o el programa.',
      'Descarga las copias sin esos datos. Tus fotos originales no cambian.',
    ],
    sections: [
      {
        title: 'Qué guarda una foto sin que lo veas',
        text: [
          'Al tomar una foto, el teléfono suele escribir dentro del archivo la fecha, el modelo de la cámara y, si la ubicación está activada, las coordenadas del lugar. Son los metadatos, casi siempre en un formato llamado EXIF. Quien reciba el archivo original puede leerlos y saber, por ejemplo, dónde vives.',
        ],
      },
      {
        title: 'La imagen queda igual',
        text: [
          'Makits quita los metadatos sin volver a comprimir la foto, así que no pierde calidad. Solo conserva lo necesario para verla bien, como hacia qué lado va girada.',
          'Una foto con tu ubicación es justo lo que no conviene subir a una web desconocida. Aquí se limpia en tu navegador y no se envía. Puedes comprobarlo: abre esta página, corta internet y límpiala.',
        ],
      },
    ],
    questions: [
      { question: '¿WhatsApp o Instagram no quitan ya la ubicación?', answer: 'Muchas aplicaciones la quitan al publicar una foto, pero no siempre si la envías como documento, por correo o en un enlace para descargar. Si la limpias antes, no dependes de eso.' },
      { question: '¿Sirve para fotos HEIC del iPhone?', answer: 'Aquí se limpian JPG, PNG y WebP. Si tu navegador puede abrir la HEIC, pásala a JPG con «Comprimir y convertir imágenes»: también le quita los datos.' },
      { question: '¿Borra lo que se ve en la foto?', answer: 'No. Un cartel, una placa o una cara siguen ahí: solo se quitan los datos ocultos del archivo.' },
    ],
  },
  en: {
    steps: [
      'Choose one or more JPG, PNG or WebP photos.',
      'See what hidden data each one has: the place, the date, the camera or the program.',
      'Download the copies without that data. Your original photos do not change.',
    ],
    sections: [
      {
        title: 'What a photo stores without you seeing it',
        text: [
          'When you take a photo, your phone usually writes the date, the camera model and, if location is on, the coordinates of the place inside the file. This is metadata, almost always in a format called EXIF. Anyone who gets the original file can read it and find out, for example, where you live.',
        ],
      },
      {
        title: 'The image stays the same',
        text: [
          'Makits removes the metadata without compressing the photo again, so it loses no quality. It only keeps what is needed to show it properly, such as which way it is rotated.',
          'A photo with your location is exactly what you should not upload to a website you do not know. Here it is cleaned in your browser and never sent. You can check it: open this page, turn off the internet and clean it.',
        ],
      },
    ],
    questions: [
      { question: 'Don’t WhatsApp or Instagram already remove the location?', answer: 'Many apps remove it when you post a photo, but not always if you send it as a document, by email or as a download link. If you clean it first, you do not depend on that.' },
      { question: 'Does it work with HEIC photos from an iPhone?', answer: 'This tool cleans JPG, PNG and WebP. If your browser can open the HEIC file, turn it into JPG with “Compress and convert images”: that removes the data too.' },
      { question: 'Does it hide what is in the picture?', answer: 'No. A sign, a number plate or a face is still there: only the hidden data in the file is removed.' },
    ],
  },
};
