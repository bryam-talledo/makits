import type { RefObject } from 'preact/compat';

/** El selector de archivos del sistema, sin dibujo propio: lo abre un botón con `ref.current.click()`. */
export default function FilePicker({
  ref,
  accept,
  multiple,
  onFiles,
}: {
  ref: RefObject<HTMLInputElement | null>;
  accept?: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
}) {
  return (
    <input
      ref={ref}
      type="file"
      accept={accept}
      multiple={multiple}
      hidden
      onChange={(event) => {
        const files = Array.from(event.currentTarget.files ?? []);
        // Sin vaciarlo, elegir otra vez el mismo archivo no avisaría.
        event.currentTarget.value = '';
        onFiles(files);
      }}
    />
  );
}
