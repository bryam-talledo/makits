import { PDFArray, PDFDict, PDFRef, PDFStream, type PDFContext, type PDFObject } from '@cantoo/pdf-lib';

/** Tira lo que nada usa: al editar un PDF, muchos programas dejan dentro las versiones anteriores. */
export function removeUnused(context: PDFContext) {
  const used = new Set<PDFRef>();
  const pending: (PDFObject | undefined)[] = Object.values(context.trailerInfo);
  while (pending.length) {
    const object = pending.pop();
    if (object instanceof PDFRef) {
      if (used.has(object)) continue;
      used.add(object);
      pending.push(context.lookup(object));
    } else if (object instanceof PDFStream) pending.push(object.dict);
    else if (object instanceof PDFDict) pending.push(...object.values());
    else if (object instanceof PDFArray) pending.push(...object.asArray());
  }
  for (const [ref] of context.enumerateIndirectObjects()) if (!used.has(ref)) context.delete(ref);
}
