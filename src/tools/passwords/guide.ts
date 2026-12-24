import type { Guides } from '../../shared/guide';

export const guides: Guides = {
  es: {
    steps: [
      'Elige qué quieres generar: una contraseña, una frase o un PIN.',
      'Ajusta el largo y lo que debe llevar. El medidor te dice si es débil, aceptable o fuerte.',
      'Cópiala y guárdala en tu gestor de contraseñas. Si no te convence, pide otra.',
    ],
    sections: [
      {
        title: '¿Contraseña, frase o PIN?',
        text: [
          'Una contraseña al azar, de 8 a 64 caracteres, es la mejor opción si la va a recordar un gestor. Cada carácter que sumas la hace mucho más difícil de adivinar: el largo ayuda más que los símbolos raros.',
          'Una frase une de 4 a 8 palabras sueltas en español. Sirve para las pocas claves que tienes que escribir de memoria, como la del propio gestor o la de tu computadora. Es fuerte porque las palabras salen al azar: una frase conocida o la letra de una canción se adivinan enseguida.',
          'Un PIN, de 4 a 12 cifras, solo protege donde hay pocos intentos, como un teléfono o una tarjeta. No lo uses para una cuenta en internet.',
        ],
      },
      {
        title: 'Cómo se crea',
        text: [
          'Todo sale del generador criptográfico de tu navegador, no de una fórmula predecible. La contraseña se crea en tu dispositivo y no se envía a ningún lado. El historial está apagado y, si lo activas, se queda en este navegador.',
        ],
      },
    ],
    questions: [
      { question: '¿Qué largo debe tener una contraseña segura?', answer: 'Para una cuenta importante, apunta a 16 caracteres al azar o más, y deja que la guarde un gestor. Si es una frase, 7 palabras es un buen punto de partida.' },
      { question: '¿Puedo usar la misma en varios sitios?', answer: 'Mejor no. Si un sitio sufre un robo de datos, probarán esa clave en todos los demás. Usa una distinta en cada uno.' },
      { question: 'El sitio me pide números y símbolos, ¿qué hago?', answer: 'Puedes fijar un mínimo de cada uno. En las frases, agrega un número o cambia algunas letras por símbolos.' },
    ],
  },
  en: {
    steps: [
      'Choose what to generate: a password, a passphrase or a PIN.',
      'Set the length and what it should include. The meter tells you if it is weak, fair or strong.',
      'Copy it and save it in your password manager. If you do not like it, ask for another one.',
    ],
    sections: [
      {
        title: 'Password, passphrase or PIN?',
        text: [
          'A random password, from 8 to 64 characters, is the best choice when a password manager will remember it. Every character you add makes it much harder to guess: length helps more than unusual symbols.',
          'A passphrase joins 4 to 8 unrelated English words. Use it for the few passwords you have to type from memory, such as the one for your manager or your computer. It is strong because the words are random: a famous quote or a song lyric is quickly guessed.',
          'A PIN, from 4 to 12 digits, only protects you where attempts are limited, such as a phone or a card. Do not use one for an online account.',
        ],
      },
      {
        title: 'How it is created',
        text: [
          'Everything comes from your browser’s cryptographic generator, not from a predictable formula. The password is created on your device and is not sent anywhere. The history is off and, if you turn it on, it stays in this browser.',
        ],
      },
    ],
    questions: [
      { question: 'How long should a secure password be?', answer: 'For an important account, aim for 16 random characters or more and let a manager store it. For a passphrase, 7 words is a good starting point.' },
      { question: 'Can I use the same one on several sites?', answer: 'Better not. If one site is breached, that password will be tried on all the others. Use a different one for each.' },
      { question: 'The site asks for numbers and symbols. What do I do?', answer: 'You can set a minimum of each. In passphrases, add a number or swap some letters for symbols.' },
    ],
  },
};
