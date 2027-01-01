import { Circle, Maximize, Settings, Square, Star, Triangle, X } from 'lucide-preact';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/compat';
import type { Locale } from '../../shared/i18n';
import { lessMotion } from '../../shared/motion';
import { randomInt } from '../../shared/random';
import { oneOf, useSaved } from '../../shared/storage';
import Checkbox from '../../shared/ui/Checkbox';
import IconButton from '../../shared/ui/IconButton';
import RadioChoices from '../../shared/ui/RadioChoices';
import SoftButton from '../../shared/ui/SoftButton';
import { COUNTDOWN, draw, freeColor, MIN_FINGERS, OUTLINES, SHAPES, type Mode, type Shape } from './processor';
import { playCountdown, playResult, playTouch, unlockSound } from './sound';
import { texts } from './texts';
import './finger-chooser.css';

interface Finger {
  id: number;
  x: number;
  y: number;
  color: number;
}

const MODES: readonly Mode[] = ['winner', 'teams'];
interface Options {
  shape: Shape;
  sound: boolean;
}

const SHAPE_ICONS = { circle: Circle, triangle: Triangle, square: Square, star: Star };

/** Lo que hay que bajar desde el borde de arriba para que el número del equipo quepa encima. */
const NUMBER_ROOM = 120;

const DEFAULTS: Options = { shape: 'circle', sound: false };

const restore = ({ shape, sound }: Partial<Options>): Options => ({ shape: oneOf(SHAPES, shape, DEFAULTS.shape), sound: sound === true });

/** Quien se va se encoge y se desvanece. Es una copia suya: la de verdad ya no está. */
function fadeOut(element: HTMLElement) {
  if (lessMotion()) return;
  const ghost = element.cloneNode(true) as HTMLElement;
  ghost.className = 'chooser-ghost';
  element.after(ghost);
  ghost.firstElementChild!.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(0.6)' }], { duration: 180, easing: 'ease-in', fill: 'forwards' }).onfinish = () => ghost.remove();
}

export default function FingerChooser({ locale }: { locale: Locale }) {
  const t = texts[locale];
  const [mode, setMode] = useState<Mode>('winner');
  const [options, setOptions] = useSaved('finger-chooser', DEFAULTS, restore);
  const { shape, sound } = options;
  const outline = OUTLINES[shape];
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);

  // La burbuja se cierra como cualquier desplegable: al tocar fuera o con Escape.
  // De diseño: así escucha desde que se ve, no un momento después.
  useLayoutEffect(() => {
    if (!open) return;
    const outside = (event: Event) => !menu.current!.contains(event.target as Node) && setOpen(false);
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      menu.current!.querySelector('button')!.focus();
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);
  const [fingers, setFingers] = useState<Finger[]>([]);
  /** El grupo de cada dedo, en el orden de `fingers`. Sin valor, todavía no se eligió. */
  const [groups, setGroups] = useState<number[] | null>(null);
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
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && !open && leave();
    const onChange = () => !document.fullscreenElement && setFull(false);
    document.addEventListener('keydown', onKey);
    document.addEventListener('fullscreenchange', onChange);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('fullscreenchange', onChange);
    };
  }, [full, open]);

  /**
   * La zona tapa la ventana en todos los equipos. Donde se puede, además se ocultan las barras del
   * navegador; el iPhone no lo permite.
   */
  function enter() {
    if (sound) unlockSound();
    height.current = stage.current!.offsetHeight;
    setFull(true);
    stage.current!.requestFullscreen?.().catch(() => {});
  }

  function leave() {
    setOpen(false);
    setFull(false);
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  }

  // La cuenta vuelve a empezar cada vez que entra o sale un dedo.
  const ids = fingers.map((finger) => finger.id).join();
  useEffect(() => {
    if (chosen.current || fingers.length < MIN_FINGERS) return;
    const stopTicks = sound ? playCountdown(COUNTDOWN) : undefined;
    const timer = setTimeout(() => {
      if (sound) playResult();
      // El iPhone no vibra desde una web; donde no se puede, no pasa nada.
      navigator.vibrate?.(mode === 'winner' ? [60, 40, 160] : 60);
      setGroups(draw(fingers.length, mode, randomInt));
    }, COUNTDOWN * 1000);
    return () => {
      clearTimeout(timer);
      stopTicks?.();
    };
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
    if (sound) {
      unlockSound();
      playTouch();
    }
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
    // En el iPhone, el permiso para sonar llega al levantar el dedo.
    if (sound) unlockSound();
    if (!down.current.delete(event.pointerId) || groups) return;
    const leaving = area.current!.querySelector<HTMLElement>(`[data-finger="${event.pointerId}"]`);
    if (leaving) fadeOut(leaving);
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
    : fingers.length >= MIN_FINGERS ? t.counting : fingers.length ? t.more : t.start;

  const winner = mode === 'winner' && groups ? fingers[groups.indexOf(0)] : undefined;
  /** Hasta dónde llega el color: más que la diagonal de la ventana, desde cualquier dedo. */
  const reach = winner ? Math.hypot(innerWidth, innerHeight) : 0;
  const counting = !groups && fingers.length >= MIN_FINGERS;

  const settings = (
    <div className="chooser-menu" ref={menu}>
      <div className="icon-buttons">
        <IconButton icon={Settings} label={t.options} title={t.options} aria-expanded={open} onClick={() => setOpen(!open)} />
      </div>
      {open && (
        <div className="chooser-bubble" role="group" aria-label={t.options}>
          {/* A pantalla completa no se ven los botones de arriba: el modo va aquí */}
          {full && <RadioChoices name="chooser-mode-full" options={MODES} value={mode} label={(option) => t.modes[option]} onChange={choose} />}
          <p>{t.shape}</p>
          <RadioChoices name="chooser-shape" options={SHAPES} value={shape} label={(option) => t.shapes[option]} icon={(option) => SHAPE_ICONS[option]} onChange={(next) => setOptions({ ...options, shape: next })} />
          <Checkbox
            checked={sound}
            onChange={(checked) => {
              if (checked) {
                unlockSound();
                playResult();
              }
              setOptions({ ...options, sound: checked });
            }}
          >
            {t.sound}
          </Checkbox>
        </div>
      )}
    </div>
  );

  return (
    <div className="chooser">
      <div className="chooser-top">
        <RadioChoices name="chooser-mode" options={MODES} value={mode} label={(option) => t.modes[option]} onChange={choose} />
        {!full && settings}
      </div>
      {!touch && <p className="notice">{t.noTouch}</p>}
      <div style={full ? { height: `${height.current}px` } : undefined}>
        <div className={full ? 'chooser-stage is-full' : 'chooser-stage'} ref={stage}>
          <div
            className={winner ? 'chooser-area is-flooded' : 'chooser-area'}
            ref={area}
            role="application"
            aria-label={t.area}
            onPointerDown={press}
            onPointerMove={move}
            onPointerUp={lift}
            onPointerCancel={lift}
            onContextMenu={(event: Event) => event.preventDefault()}
          >
            {winner && (
              <span
                className="chooser-flood"
                data-color={winner.color}
                style={{ left: `${winner.x - reach}px`, top: `${winner.y - reach}px`, width: `${2 * reach}px`, height: `${2 * reach}px` }}
                aria-hidden="true"
              />
            )}
            {/* Sin nadie tocando, el aviso va al centro; con dedos, arriba, para dejarles el sitio */}
            <div className={groups ? 'chooser-message is-done' : fingers.length ? 'chooser-message' : 'chooser-message is-empty'}>
              <p className="chooser-status" role="status">{status}</p>
            </div>
            {fingers.map((finger, index) => {
              const group = groups?.[index];
              const won = mode === 'winner' && group === 0;
              const team = mode === 'teams' && group !== undefined ? group + 1 : null;
              return (
                // Fuera va el sitio, que sigue al dedo; dentro, lo que crece y se apaga.
                <span
                  key={finger.id}
                  data-finger={finger.id}
                  className={`chooser-finger${won ? ' is-winner' : ''}${mode === 'winner' && group === 1 ? ' is-out' : ''}`}
                  data-color={team === null ? finger.color : team - 1}
                  style={{ transform: `translate3d(${finger.x}px, ${finger.y}px, 0)` }}
                  aria-hidden="true"
                >
                  <span className="chooser-ring">
                    <svg viewBox="0 0 100 100">
                      <path className="chooser-edge" d={outline.path} />
                      <path className="chooser-track" d={outline.path} />
                      {/* Cada vez que entra o sale alguien, la clave cambia y el contorno vuelve a empezar */}
                      <path
                        key={counting ? `${ids} ${mode} ${shape}` : 'still'}
                        className={counting ? 'chooser-arc is-filling' : 'chooser-arc'}
                        d={outline.path}
                        stroke-dasharray={outline.length}
                        style={{ '--length': outline.length, '--time': `${COUNTDOWN}s` }}
                      />
                    </svg>
                    {/* Arriba del todo no cabe el número: va debajo */}
                    {team !== null && <b className={finger.y < NUMBER_ROOM ? 'is-below' : undefined}>{team}</b>}
                  </span>
                </span>
              );
            })}
          </div>
          {full && (
            <div className="chooser-exit">
              {settings}
              <div className="icon-buttons">
                <IconButton icon={X} label={t.exit} title={t.exit} onClick={leave} />
              </div>
            </div>
          )}
        </div>
      </div>
      <SoftButton icon={Maximize} onClick={enter}>{t.full}</SoftButton>
      <p className="chooser-note">{groups ? t.again : t.limit}</p>
    </div>
  );
}
