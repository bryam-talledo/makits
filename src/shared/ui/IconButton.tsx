import type { ComponentProps, ComponentType } from 'preact/compat';

/** Un botón que es solo un icono. Va dentro de `.icon-buttons`, y `label` es el nombre que leen los lectores de pantalla. */
export default function IconButton({ icon: Icon, label, ...props }: ComponentProps<'button'> & {
  icon: ComponentType<{ 'aria-hidden': 'true' }>;
  label: string;
}) {
  return (
    <button type="button" aria-label={label} {...props}>
      <Icon aria-hidden="true" />
    </button>
  );
}
