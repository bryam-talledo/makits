import { Check, ChevronDown, type LucideIcon } from 'lucide-preact';
import { useEffect, useRef, type AnchorHTMLAttributes } from 'preact/compat';
import { setUpPicker } from './picker-behavior';

/** Lo que hace funcionar una lista desplegable: el <details> al que se le pone y qué hacer al elegir. */
export function usePicker<T extends string>(onChange?: (option: T) => void) {
  const picker = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    setUpPicker(picker.current!, controller.signal);
    return () => controller.abort();
  }, []);

  function choose(option: T) {
    onChange?.(option);
    picker.current!.open = false;
    // Ya está a la vista: sin esto, en la barra fija de abajo la página daría un salto.
    picker.current!.querySelector('summary')!.focus({ preventScroll: true });
  }

  return { picker, choose };
}

/**
 * Lista desplegable para elegir una cosa entre muchas. Es la única de Makits:
 * el <select> del navegador no deja dibujar su lista. Con `link`, cada opción
 * lleva a otra página, como en el idioma; si no, avisa con `onChange`.
 */
export default function Picker<T extends string>({ label, options, value, text, onChange, link, icon: Icon, short }: {
  label: string;
  options: readonly T[];
  value: T;
  text: (option: T) => string;
  onChange?: (option: T) => void;
  link?: (option: T) => AnchorHTMLAttributes<HTMLAnchorElement>;
  icon?: LucideIcon;
  /** Para la barra: sin título y con este texto corto, como «ES». */
  short?: string;
}) {
  const { picker, choose } = usePicker(onChange);

  return (
    <>
      {!short && <p className="label" aria-hidden="true">{label}</p>}
      <details className={short ? 'picker compact' : 'picker'} ref={picker}>
        <summary aria-label={`${label}: ${short ? `${short}, ` : ''}${text(value)}`}>
          {Icon && <Icon aria-hidden="true" />}
          {short ?? text(value)}
          <ChevronDown aria-hidden="true" strokeWidth={3} />
        </summary>
        <ul>
          {options.map((option) => {
            const current = option === value || undefined;
            const content = <>{text(option)}{current && <Check aria-hidden="true" strokeWidth={3.5} />}</>;
            return (
              <li key={option}>
                {link
                  ? <a {...link(option)} aria-current={current}>{content}</a>
                  : <button type="button" aria-current={current} onClick={() => choose(option)}>{content}</button>}
              </li>
            );
          })}
        </ul>
      </details>
    </>
  );
}
