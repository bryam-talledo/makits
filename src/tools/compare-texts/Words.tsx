import type { Part, SideName } from './processor';

/** El texto de una línea con las palabras que cambiaron marcadas. Sin `parts`, sale tal cual. */
export default function Words({ side, text, parts }: { side: SideName; text: string; parts?: Part[] }) {
  const Mark = side === 'before' ? 'del' : 'ins';
  return parts ? parts.map((part, index) => (part.changed ? <Mark key={index}>{part.text}</Mark> : part.text)) : text;
}
