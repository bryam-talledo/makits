import { memo, useLayoutEffect, useRef } from 'preact/compat';
import { lessMotion } from '../../../shared/motion';
import type { SceneId } from '../processor';
import { cake } from './cake';
import { coffee } from './coffee';
import { flight } from './flight';
import { road } from './road';
import type { ArtProps, Scene } from './types';

export const scenes: Record<SceneId, Scene> = { coffee, cake, road, flight };

/** El dibujo no cambia con el tiempo: lo mueven las animaciones, así que no se vuelve a pintar en cada tic. */
const Art = memo(({ id, ...props }: ArtProps & { id: SceneId }) => {
  const { Art: Drawing } = scenes[id];
  return <Drawing {...props} />;
});

type Props = ArtProps & { id: SceneId; duration: number; spent: number; running: boolean; label: string };

export default function SceneView({ id, duration, spent, running, label, ...art }: Props) {
  const svg = useRef<SVGSVGElement>(null);
  const animations = useRef<Animation[]>([]);

  useLayoutEffect(() => {
    animations.current = scenes[id].animate(svg.current!, duration);
    for (const animation of animations.current) animation.pause();
    return () => animations.current.forEach((animation) => animation.cancel());
  }, [id, duration]);

  // Las animaciones van solas; aquí solo se ponen en hora, y se detienen o siguen con el reloj.
  useLayoutEffect(() => {
    const smooth = running && !lessMotion();
    for (const animation of animations.current) {
      if (!smooth || Math.abs(Number(animation.currentTime) - spent) > 400) animation.currentTime = spent;
      // Una ya terminada volvería al principio con play().
      if (!smooth) animation.pause();
      else if (animation.playState === 'paused') animation.play();
    }
  }, [id, duration, spent, running]);

  return (
    <svg ref={svg} viewBox="0 0 360 360" role="img" aria-label={label}>
      <Art key={id} id={id} {...art} />
    </svg>
  );
}
