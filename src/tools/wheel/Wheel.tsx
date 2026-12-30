import { PenLine, RotateCcw, Trash2 } from 'lucide-preact';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/compat';
import type { Locale } from '../../shared/i18n';
import { randomInt } from '../../shared/random';
import { showAboveBar } from '../../shared/show-above-bar';
import Button from '../../shared/ui/Button';
import Checkbox from '../../shared/ui/Checkbox';
import IconButton from '../../shared/ui/IconButton';
import { noTranslate } from '../../shared/ui/no-translate';
import { ErrorNotice } from '../../shared/ui/Notices';
import SoftButton from '../../shared/ui/SoftButton';
import TextBox from '../../shared/ui/TextBox';
import Celebration, { preloadMascot } from './Celebration';
import Drawing from './Drawing';
import { colorOf, landing, MAX_OPTIONS, readOptions, SPIN_AND_SETTLE, spinFrames, without } from './processor';
import { texts } from './texts';
import './wheel.css';

const TURNS = 5;
const POP = 1100;

export default function Wheel({ locale }: { locale: Locale }) {
  const t = texts[locale];
  const [text, setText] = useState('');
  const [remove, setRemove] = useState(false);
  /** Las que ya no están en la ruleta, en el orden en que salieron. La última sigue a la vista hasta el próximo giro. */
  const [drawn, setDrawn] = useState<string[]>([]);
  /** El lugar en la ruleta de la que salió, o de la que va a salir mientras gira. */
  const [place, setPlace] = useState<number | null>(null);
  /** Lo que salió antes del giro que se ve, se quiten o no de la ruleta. */
  const [past, setPast] = useState<string[]>([]);
  const [spinning, setSpinning] = useState(false);
  /** La porción ganadora sale y vuelve a su sitio antes de celebrar. */
  const [popping, setPopping] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const [angle, setAngle] = useState({ from: 0, to: 0 });
  const textarea = useRef<HTMLTextAreaElement>(null);
  const disc = useRef<SVGGElement>(null);
  const main = useRef<HTMLDivElement>(null);
  const pegRing = useRef<SVGGElement>(null);
  const pointer = useRef<SVGGElement>(null);

  const isExample = !text.trim();
  const options = useMemo(() => (isExample ? t.example : readOptions(text)), [text, isExample, t]);
  const items = useMemo(() => without(options, drawn), [options, drawn]);
  const winner = place === null ? null : items[place]!;
  const out = remove && winner !== null && !spinning ? [...drawn, winner] : drawn;
  const history = winner !== null && !spinning ? [...past, winner] : past;
  const finished = remove && winner !== null && items.length === 1 && !spinning;
  const tooMany = options.length > MAX_OPTIONS;
  const tooFew = options.length < 2;

  // Lo escrito antes de que Preact se active ya está en el campo: se recupera aquí.
  useEffect(() => {
    if (textarea.current?.value) setText(textarea.current.value);
  }, []);

  // Antes de que se pinte el lugar final: si no, se vería el resultado un instante.
  useLayoutEffect(() => {
    if (!spinning) return;
    const frames = spinFrames(angle.from, angle.to, items.length);
    const play = (element: SVGGElement, turn: (frame: (typeof frames)[number]) => number) =>
      element.animate(
        frames.map((frame) => ({ transform: `rotate(${turn(frame)}deg)` })),
        { duration: SPIN_AND_SETTLE },
      );
    const running = [play(disc.current!, (frame) => frame.wheel), play(pegRing.current!, (frame) => frame.wheel), play(pointer.current!, (frame) => frame.pointer)];
    running[0]!.onfinish = () => {
      setSpinning(false);
      setPopping(true);
    };
    return () => running.forEach((animation) => animation.cancel());
  }, [spinning]);

  useLayoutEffect(() => {
    if (!popping || place === null) return;
    // La ganadora es la última que se dibuja.
    const slice = disc.current!.lastElementChild as SVGGElement;
    const turn = ((place * 360) / items.length) * (Math.PI / 180);
    const out = `translate(${(Math.sin(turn) * 12).toFixed(2)}px, ${(-Math.cos(turn) * 12).toFixed(2)}px)`;
    const animation = slice.animate(
      [
        { transform: 'translate(0px, 0px) scale(1) rotate(0deg)' },
        { transform: `${out} scale(1.09) rotate(0deg)`, offset: 0.25 },
        { transform: `${out} scale(1.09) rotate(-4deg)`, offset: 0.4 },
        { transform: `${out} scale(1.09) rotate(3deg)`, offset: 0.55 },
        { transform: `${out} scale(1.07) rotate(0deg)`, offset: 0.7 },
        { transform: 'translate(0px, 0px) scale(0.97) rotate(0deg)', offset: 0.88 },
        { transform: 'translate(0px, 0px) scale(1) rotate(0deg)' },
      ],
      { duration: POP, easing: 'ease-in-out' },
    );
    animation.onfinish = () => {
      setPopping(false);
      setCelebrating(true);
    };
    return () => animation.cancel();
  }, [popping]);

  function restart() {
    setDrawn([]);
    setPast([]);
    setPlace(null);
    setPopping(false);
    setCelebrating(false);
    setAngle({ from: 0, to: 0 });
  }

  function write(next: string) {
    setText(next);
    // Las que ya salieron siguen fuera, salvo que se hayan borrado de la lista.
    const written = readOptions(next);
    setDrawn(out.filter((option) => written.includes(option)));
    // El historial no se toca al editar la lista. Solo se vacía al borrarla o al dejar el ejemplo.
    setPast(isExample || !written.length ? [] : history);
    setPlace(null);
    setPopping(false);
    setCelebrating(false);
    setAngle({ from: 0, to: 0 });
  }

  function spin() {
    if (spinning) return;
    if (finished) return restart();
    const left = without(options, out);
    if (!left.length) return;
    // Primero elige el azar y después la ruleta va hasta ahí: el dibujo no decide nada.
    const index = randomInt(left.length);
    const from = angle.to % 360;
    setDrawn(out);
    setPast(history);
    setPlace(index);
    setPopping(false);
    setCelebrating(false);
    setAngle({ from, to: landing(from, index, left.length, Math.random() * 0.7 - 0.35, TURNS) });
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    setSpinning(!still);
    if (!still) preloadMascot();
    showAboveBar(main.current!, '.wheel-drawing', '.wheel-result', still ? 'instant' : 'smooth');
  }

  return (
    <div className="wheel">
      {celebrating && winner !== null && <Celebration title={t.result} name={winner} color={colorOf(place!, items.length)} close={t.close} onEnd={() => setCelebrating(false)} />}
      <div className="wheel-main" ref={main}>
        {!tooMany && (
          // Tocar la ruleta es otro modo de girarla; con teclado, está el botón.
          <div className="wheel-touch" data-ready={!tooFew && !spinning && items.length > 0 ? '' : undefined} onClick={() => !tooFew && items.length > 0 && spin()}>
            <Drawing items={items} angle={angle.to} winner={spinning ? null : place} label={t.wheel(items.length)} disc={disc} pegRing={pegRing} pointer={pointer} />
          </div>
        )}
        <div className="wheel-result" role="status">
          {spinning ? (
            <p>{t.spinning}</p>
          ) : winner !== null ? (
            <>
              <p>{t.result}</p>
              <strong {...noTranslate}>{winner}</strong>
            </>
          ) : (
            !tooMany && !tooFew && <p>{t.ready}</p>
          )}
        </div>
        <ErrorNotice>{tooMany ? t.tooMany : tooFew && t.tooFew}</ErrorNotice>
        <div className="action-bar">
          <div className="actions">
            <Button primary disabled={tooMany || tooFew || !items.length} aria-disabled={spinning || undefined} onClick={spin}>
              {finished ? t.restart : winner !== null && !spinning ? t.again : t.spin}
            </Button>
          </div>
        </div>
        {isExample && (
          <div className="wheel-example">
            <p>{t.exampleNote}</p>
            <SoftButton icon={PenLine} onClick={() => textarea.current?.focus()}>{t.write}</SoftButton>
          </div>
        )}
      </div>

      <div className="wheel-options">
        <TextBox
          label={<label htmlFor="wheel-text">{t.label}</label>}
          actions={
            <div className="icon-buttons">
              <IconButton
                icon={Trash2}
                label={t.clear}
                title={t.clear}
                disabled={!text || spinning}
                onClick={() => {
                  write('');
                  textarea.current?.focus();
                }}
              />
            </div>
          }
        >
          <textarea
            id="wheel-text"
            ref={textarea}
            rows={7}
            value={text}
            onChange={(event) => write(event.currentTarget.value)}
            placeholder={t.example.join('\n')}
            readOnly={spinning}
            aria-describedby="wheel-privacy"
            spellcheck={false}
            autoComplete="off"
          />
        </TextBox>
        <Checkbox
          checked={remove}
          disabled={spinning}
          onChange={(checked) => {
            setRemove(checked);
            if (checked) return;
            // Todas vuelven a la ruleta, pero lo que ya salió queda anotado.
            setPast(history);
            setDrawn([]);
            setPlace(null);
            setPopping(false);
    setCelebrating(false);
            setAngle({ from: 0, to: 0 });
          }}
        >
          {t.remove}
        </Checkbox>
        {history.length > 0 && (
          <section aria-labelledby="wheel-drawn">
            <h2 id="wheel-drawn">{t.drawn}</h2>
            <ol {...noTranslate}>{history.map((option, index) => <li key={index}>{option}</li>)}</ol>
            <SoftButton icon={RotateCcw} disabled={spinning} onClick={restart}>{remove ? t.putBack : t.clearHistory}</SoftButton>
          </section>
        )}
        <p className="help" id="wheel-privacy">{t.privacy}</p>
      </div>
    </div>
  );
}
