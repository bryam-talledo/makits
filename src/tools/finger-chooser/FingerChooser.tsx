import { Maximize, X } from 'lucide-preact';
import { useEffect, useRef, useState } from 'preact/compat';
import type { Locale } from '../../shared/i18n';
import { randomInt } from '../../shared/random';
import IconButton from '../../shared/ui/IconButton';
import RadioChoices from '../../shared/ui/RadioChoices';
import SoftButton from '../../shared/ui/SoftButton';
import { COUNTDOWN, draw, freeColor, MIN_FINGERS, type Mode } from './processor';
import { texts } from './texts';
import './finger-chooser.css';

interface Finger {
  id: number;
  x: number;
  y: number;
  color: number;
}

const MODES: readonly Mode[] = ['winner', 'teams'];

export default function FingerChooser({ locale }: { locale: Locale }) {
  const t = texts[locale];
  const [mode, setMode] = useState<Mode>('winner');
  const [fingers, setFingers] = useState<Finger[]>([]);
  /** El grupo de cada dedo, en el orden de `fingers`. Sin valor, todavía no se eligió. */
  const [groups, setGroups] = useState<number[] | null>(null);
  const [seconds, setSeconds] = useState(COUNTDOWN);
  const [touch, setTouch] = useState(true);
  const [full, setFull] = useState(false);
  /** El alto que ocupaba la zona: se reserva mientras está a pantalla completa, para que la página no salte. */
  const height = useRef(0);
  const area = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  /** Los dedos que siguen tocando: después del sorteo los dibujos se quedan aunque se levanten. */
  const down = useRef(new Set<number>());
  const chosen = useRef(false);
  chosen.current = groups !== null;

  useEffect(() => {
    setTouch(matchMedia('(any-pointer: coarse)').matches);
    // Sin esto, mantener varios dedos abre menús o gestos del sistema. Tiene que ser un oyente no pasivo.
    const stop = (event: Event) => event.preventDefault();
    const element = area.current!;
    element.addEventListener('touchstart', stop, { passive: false });
    return () => element.removeEventListener('touchstart', stop);
  }, []);

  // Con Escape o con el gesto de «atrás», el navegador sale por su cuenta: la zona tiene que volver.
  useEffect(() => {
    if (!full) return;
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && leave();
    const onChange = () => !document.fullscreenElement && setFull(false);
    document.addEventListener('keydown', onKey);
    document.addEventListener('fullscreenchange', onChange);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('fullscreenchange', onChange);
    };
  }, [full]);

  /**
   * La zona tapa la ventana en todos los equipos. Donde se puede, además se ocultan las barras del
   * navegador; el iPhone no lo permite.
   */
  function enter() {
    height.current = stage.current!.offsetHeight;
    setFull(true);
    stage.current!.requestFullscreen?.().catch(() => {});
  }

  function leave() {
    setFull(false);
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  }

  // La cuenta vuelve a empezar cada vez que entra o sale un dedo.
  const ids = fingers.map((finger) => finger.id).join();
  useEffect(() => {
    if (chosen.current || fingers.length < MIN_FINGERS) return;
    setSeconds(COUNTDOWN);
    let left = COUNTDOWN;
    const timer = setInterval(() => {
      left -= 1;
      if (left > 0) return setSeconds(left);
      clearInterval(timer);
      setGroups(draw(fingers.length, mode, randomInt));
    }, 1000);
    return () => clearInterval(timer);
  }, [ids, mode]);

  const position = (event: PointerEvent) => {
    const box = area.current!.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  };

  function press(event: PointerEvent) {
    // Con el ratón solo habría un «dedo».
    if (event.pointerType === 'mouse') return;
    const first = down.current.size === 0;
    down.current.add(event.pointerId);
    // Con el resultado a la vista, solo empieza otra ronda cuando ya no quedaba nadie tocando.
    if (groups && !first) return;
    const place = position(event);
    if (groups) setGroups(null);
    setFingers((now) => {
      const rest = groups ? [] : now.filter((finger) => finger.id !== event.pointerId);
      return [...rest, { id: event.pointerId, ...place, color: freeColor(rest.map((finger) => finger.color)) }];
    });
  }

  function move(event: PointerEvent) {
    if (groups || !down.current.has(event.pointerId)) return;
    const place = position(event);
    setFingers((now) => now.map((finger) => (finger.id === event.pointerId ? { ...finger, ...place } : finger)));
  }

  function lift(event: PointerEvent) {
    if (!down.current.delete(event.pointerId) || groups) return;
    setFingers((now) => now.filter((finger) => finger.id !== event.pointerId));
  }

  function choose(next: Mode) {
    setMode(next);
    if (!groups) return;
    setGroups(null);
    setFingers([]);
  }

  const status = groups
    ? mode === 'winner' ? t.winner : t.teams
    : fingers.length >= MIN_FINGERS ? t.counting(seconds) : fingers.length ? t.more : t.start;

  return (
    <div className="chooser">
      <RadioChoices name="chooser-mode" options={MODES} value={mode} label={(option) => t.modes[option]} onChange={choose} />
      {!touch && <p className="notice">{t.noTouch}</p>}
      <div style={full ? { height: `${height.current}px` } : undefined}>
        <div className={full ? 'chooser-stage is-full' : 'chooser-stage'} ref={stage}>
          <div
            className="chooser-area"
            ref={area}
            role="application"
            aria-label={t.area}
            onPointerDown={press}
            onPointerMove={move}
            onPointerUp={lift}
            onPointerCancel={lift}
            onContextMenu={(event: Event) => event.preventDefault()}
          >
            <p className="chooser-status" role="status">{status}</p>
            {fingers.map((finger, index) => {
              const group = groups?.[index];
              const won = mode === 'winner' && group === 0;
              const team = mode === 'teams' && group !== undefined ? group + 1 : null;
              return (
                <span
                  key={finger.id}
                  className={`chooser-finger${won ? ' is-winner' : ''}${mode === 'winner' && group === 1 ? ' is-out' : ''}`}
                  data-color={team === null ? finger.color : team - 1}
                  style={{ left: `${finger.x}px`, top: `${finger.y}px` }}
                  aria-hidden="true"
                >
                  {team !== null && <b>{team}</b>}
                </span>
              );
            })}
          </div>
          {full && (
            <div className="icon-buttons chooser-exit">
              <IconButton icon={X} label={t.exit} title={t.exit} onClick={leave} />
            </div>
          )}
        </div>
      </div>
      <SoftButton icon={Maximize} onClick={enter}>{t.full}</SoftButton>
      <p className="chooser-note">{groups ? t.again : t.limit}</p>
    </div>
  );
}
