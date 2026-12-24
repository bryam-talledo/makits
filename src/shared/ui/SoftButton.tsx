import type { LucideIcon } from 'lucide-preact';
import type { ComponentProps } from 'preact/compat';

/** Una acción secundaria, como borrar o deshacer: se nota que es un botón, sin competir con el principal. */
export default function SoftButton({ icon: Icon, className = '', children, ...props }: ComponentProps<'button'> & { icon: LucideIcon }) {
  return (
    <button type="button" className={`button-soft ${className}`.trim()} {...props}>
      <Icon aria-hidden="true" strokeWidth={2.5} />
      {children}
    </button>
  );
}
