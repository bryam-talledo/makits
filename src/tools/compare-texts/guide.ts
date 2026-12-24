import type { Guides } from '../../shared/guide';

export const guides: Guides = {
  es: {
    steps: [
      'Pega el texto original a un lado y el cambiado al otro, o abre dos archivos.',
      'Mira lo quitado y lo agregado, resaltado en cada texto mientras escribes.',
      'Salta de una diferencia a otra con las flechas o descárgalas en un archivo .diff.',
    ],
    sections: [
      {
        title: 'Qué puedes comparar',
        text: [
          'Dos versiones de un contrato, un trabajo antes y después de corregirlo, una traducción o dos archivos de código. Se marca la línea que cambió y, dentro de ella, las palabras distintas. Los espacios también cuentan como diferencia, porque en código pueden importar.',
          'Abre archivos de texto de hasta 2 MB: TXT, MD, CSV, JSON, código y otros parecidos. Si tienes un Word o un PDF, copia su texto y pégalo.',
        ],
      },
      {
        title: 'Para programadores',
        text: [
          'El archivo .diff usa el formato unificado, el mismo que muestra Git: un signo menos en las líneas quitadas y un más en las agregadas. Sirve para revisar un cambio o adjuntarlo sin compartir el proyecto entero.',
        ],
      },
    ],
    questions: [
      { question: '¿Mis textos se suben a internet?', answer: 'No. Se comparan en tu navegador y no se guardan. Puedes usarlo con un documento privado, incluso sin conexión una vez abierta la página.' },
      { question: '¿Dice cuánto se parecen dos textos?', answer: 'No da un porcentaje ni busca plagio. Muestra exactamente qué cambió entre uno y otro.' },
      { question: '¿Por qué marca una línea que se ve igual?', answer: 'Suele ser un espacio de más, una tabulación o una tilde escrita de otra forma.' },
    ],
  },
  en: {
    steps: [
      'Paste the original text on one side and the changed one on the other, or open two files.',
      'See what was removed and added, highlighted in each text as you type.',
      'Jump between differences with the arrows, or download them as a .diff file.',
    ],
    sections: [
      {
        title: 'What you can compare',
        text: [
          'Two versions of a contract, an essay before and after editing, a translation or two code files. It marks the line that changed and, inside it, the words that are different. Spaces count as a difference too, because they can matter in code.',
          'It opens text files of up to 2 MB: TXT, MD, CSV, JSON, code and similar ones. If you have a Word or PDF file, copy its text and paste it.',
        ],
      },
      {
        title: 'For developers',
        text: [
          'The .diff file uses the unified format, the same one Git shows: a minus sign on removed lines and a plus sign on added ones. Use it to review a change or attach it without sharing the whole project.',
        ],
      },
    ],
    questions: [
      { question: 'Are my texts uploaded?', answer: 'No. They are compared in your browser and are not saved. You can use it with a private document, even offline once the page is open.' },
      { question: 'Does it say how similar two texts are?', answer: 'It does not give a percentage or look for plagiarism. It shows exactly what changed from one to the other.' },
      { question: 'Why does it mark a line that looks the same?', answer: 'It is usually an extra space, a tab or an accent written in a different way.' },
    ],
  },
};
