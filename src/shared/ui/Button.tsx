import type { ComponentProps } from 'preact/compat';

/** El botón de Makits. `primary` es la acción más importante de la pantalla: solo una. */
export default function Button({ primary, className = '', ...props }: ComponentProps<'button'> & { primary?: boolean }) {
  return <button type="button" className={`button ${primary ? 'button-primary' : ''} ${className}`.replace(/ +/g, ' ').trim()} {...props} />;
}
