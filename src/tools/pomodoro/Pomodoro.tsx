import { Pause, Play, RotateCcw, SkipForward } from 'lucide-preact';
import { useEffect, useRef } from 'preact/compat';
import type { Locale } from '../../shared/i18n';
import { lessMotion } from '../../shared/motion';
import { showAboveBar } from '../../shared/show-above-bar';
import { useSaved } from '../../shared/storage';
import Button from '../../shared/ui/Button';
import Checkbox from '../../shared/ui/Checkbox';
import { noTranslate } from '../../shared/ui/no-translate';
import RadioChoices from '../../shared/ui/RadioChoices';
import Range from '../../shared/ui/Range';
import SoftButton from '../../shared/ui/SoftButton';
import { clock, defaults, following, inRound, limits, phases, restoreSettings, ROUND, sceneFor, type Settings } from './processor';
import SceneView, { scenes } from './scenes/SceneView';
import { texts } from './texts';
import { useSession } from './useSession';
import './pomodoro.css';

const flags = ['sound', 'auto', 'awake'] as const;

export default function Pomodoro({ locale }: { locale: Locale }) {
  const t = texts[locale];
  const [settings, setSettings] = useSaved<Settings>('pomodoro', defaults, restoreSettings);
  const { session, duration, spent, running, finished, play, pause, reset, skip, choose } = useSession(settings);
  const main = useRef<HTMLDivElement>(null);

  const { phase } = session;
  const minutes = settings[phase];
  const scene = sceneFor(phase, minutes);
  const trip = scene === 'road' || scene === 'flight';
  const [from, to] = [0, 1].map((step) => t.places[(session.done + step) % t.places.length]!) as [string, string];
  const heading = trip ? `${from} → ${to}` : t.headings[scene];
  const progress = spent / duration;
  const left = clock(duration - spent);
  const started = running || spent > 0;
  const done = inRound(session, settings);
  const primary = running ? t.pause : finished ? t.next[following(session, true).phase] : spent ? t.resume : t.start;

  useTabTitle(started && !finished ? `${left} · ${t.phases[phase]}` : finished ? t.finished[phase] : null);

  function toggle() {
    if (running) return pause();
    play();
    showAboveBar(main.current!, '.pomodoro-scene', '.pomodoro-time', lessMotion() ? 'instant' : 'smooth');
  }

  return (
    <div className={running ? 'pomodoro is-running' : 'pomodoro'}>
      <div className="pomodoro-main" ref={main}>
        <fieldset>
          <legend className="visually-hidden">{t.phaseLabel}</legend>
          <RadioChoices name="pomodoro-phase" options={phases} value={phase} label={(option) => t.phases[option]} disabled={running} onChange={choose} />
        </fieldset>
        <h2 className="pomodoro-heading">
          {trip && <small>{t.headings[scene]}</small>}
          {heading}
        </h2>
        <div className="pomodoro-scene" data-scene={scene}>
          <SceneView
            id={scene}
            duration={duration}
            spent={spent}
            running={running}
            label={t.sceneAlt(t.headings[scene], Math.floor(progress * 100))}
            t={t}
            from={from}
            to={to}
          />
        </div>
        <p className="pomodoro-time" role="timer" {...noTranslate}>{left}</p>
        <p className="pomodoro-caption">
          {scenes[scene].caption(t, progress, minutes)}
          {running && ` · ${t.arrives(new Date(session.since! + duration - session.spent).toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit' }))}`}
        </p>
        <progress className="pomodoro-progress" aria-label={t.progress} max={duration} value={spent} />
        <div className="pomodoro-round">
          <span aria-hidden="true">{Array.from({ length: ROUND }, (_, index) => <i key={index} className={index < done ? 'is-done' : undefined} />)}</span>
          <p>{t.round(done, ROUND)}</p>
        </div>
        <p className="pomodoro-finished" role="status">{finished && t.finished[phase]}</p>
        <div className="action-bar">
          <div className="actions">
            <Button primary onClick={toggle}>
              {running ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
              {primary}
            </Button>
          </div>
        </div>
        <div className="pomodoro-secondary">
          <SoftButton icon={RotateCcw} disabled={!started && phase === 'work' && !session.done} onClick={reset}>{t.reset}</SoftButton>
          <SoftButton icon={SkipForward} onClick={skip}>{t.skip}</SoftButton>
        </div>
      </div>

      <div className="pomodoro-options">
        <h2>{t.settings}</h2>
        {phases.map((option) => (
          <div key={option}>
            <Range
              id={`pomodoro-${option}`}
              label={t.minutes[option]}
              value={settings[option]}
              min={limits[option][0]}
              max={limits[option][1]}
              showValue
              steps={[t.less, t.more]}
              disabled={started && option === phase}
              onChange={(value) => setSettings({ ...settings, [option]: value })}
            />
          </div>
        ))}
        {started && <p className="help">{t.locked}</p>}
        <p className="help">{t.scenesHelp}</p>
        {flags.map((flag) => (
          <Checkbox key={flag} checked={settings[flag]} onChange={(checked) => setSettings({ ...settings, [flag]: checked })}>{t[flag]}</Checkbox>
        ))}
        <p className="help">{t.note}</p>
      </div>
    </div>
  );
}

/** El tiempo en la pestaña, para verlo desde otra. Sin nada que contar, vuelve el título de la página. */
function useTabTitle(text: string | null) {
  const own = useRef('');
  useEffect(() => {
    own.current ||= document.title;
    document.title = text ? `${text} | Makits` : own.current;
  }, [text]);
  useEffect(() => () => void (own.current && (document.title = own.current)), []);
}
