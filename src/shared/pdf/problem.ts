// Aparte de document.ts para que la página pueda usarlo sin cargar pdf-lib.
export type PdfProblem = 'encrypted' | 'damaged' | 'password';

export class PdfError extends Error {
  constructor(readonly problem: PdfProblem) {
    super(problem);
    this.name = 'PdfError';
  }
}
