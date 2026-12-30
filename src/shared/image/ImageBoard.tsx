import { RotateCw } from 'lucide-preact';
import { useRef, type ReactNode } from 'preact/compat';
import { formatBytes } from '../format';
import type { Locale } from '../i18n';
import NotSaved from '../NotSaved';
import { useDragToReorder } from '../reorder';
import Button from '../ui/Button';
import DragGrip from '../ui/DragGrip';
import DropMore from '../ui/DropMore';
import DropZone from '../ui/DropZone';
import FilePicker from '../ui/FilePicker';
import IconButton from '../ui/IconButton';
import { ErrorNotice } from '../ui/Notices';
import RowButtons, { refocusMove } from '../ui/RowButtons';
import { useFileDrop } from '../useFileDrop';
import { usePaste } from '../usePaste';
import { texts } from './texts';
import type { ImageItem, Images } from './useImages';
import './images.css';

/** Lo común de las herramientas de imágenes: elegirlas, verlas en una lista y quitarlas. */
export default function ImageBoard({
  locale,
  images,
  busy = false,
  sortable = false,
  rotatable = false,
  detail,
  children,
}: {
  locale: Locale;
  images: Images;
  busy?: boolean;
  /** Su orden importa: se pueden mover. */
  sortable?: boolean;
  /** Cada una se puede girar. */
  rotatable?: boolean;
  /** Lo que esta herramienta dice de cada imagen, bajo su nombre. */
  detail?: (item: ImageItem) => ReactNode;
  /** Opciones y botones. Solo salen cuando ya hay imágenes. */
  children: ReactNode;
}) {
  const t = texts[locale];
  const { items, error, announcement } = images;
  const picker = useRef<HTMLInputElement>(null);
  const add = (files: File[]) => !busy && images.add(files);
  const board = useRef<HTMLDivElement>(null);
  const { dropping, dropProps } = useFileDrop(add);
  usePaste(() => board.current!.isConnected, add);
  const rows = useDragToReorder(busy || !sortable, images.place);

  /** Lo llevan los dos recuadros: al quitar una imagen, el foco vuelve al que esté a la vista. */
  const adder = { id: 'images-add', disabled: busy, onClick: () => picker.current?.click() };

  return (
    <div className={`images ${dropping ? 'is-dragging' : ''}`} ref={board} {...dropProps}>
      <FilePicker ref={picker} accept="image/*,.heic,.heif" multiple onFiles={add} />
      <p className="visually-hidden" role="status">{announcement}</p>
      {items.length === 0 ? (
        <div>
          <DropZone locale={locale} mouse={t.drop} touch={t.choose}>
            <Button primary {...adder}>{t.chooseFiles}</Button>
          </DropZone>
          <ErrorNotice>{error}</ErrorNotice>
        </div>
      ) : (
        <>
          <div className="images-files">
            <NotSaved locale={locale} />
            <DropMore label={t.add} hint={t.drop} {...adder} />
            <ErrorNotice>{error}</ErrorNotice>
            <ol className="images-list file-list" ref={rows.list}>
              {items.map((item, index) => {
                const { file, id, turn, opened } = item;
                const lying = turn % 180 !== 0;
                return (
                  <li key={id} {...(sortable && rows.rowProps(index))}>
                    {sortable && <DragGrip />}
                    <span className="images-thumb">{opened?.thumb && <img src={opened.thumb} alt="" draggable={false} style={{ rotate: `${turn}deg` }} />}</span>
                    <div className="images-name file-name">
                      <strong>{file.name}</strong>
                      {opened?.width === 0 ? (
                        <span className="images-problem file-problem">{t.unreadable}</span>
                      ) : (
                        <>
                          <span>{opened ? `${lying ? opened.height : opened.width} × ${lying ? opened.width : opened.height} px, ${formatBytes(locale, file.size)}` : t.opening}</span>
                          {opened && detail?.(item)}
                        </>
                      )}
                    </div>
                    <RowButtons
                      id={id}
                      labels={{ up: t.up(file.name), down: t.down(file.name), remove: t.remove(file.name) }}
                      busy={busy}
                      extra={rotatable && Boolean(opened?.width) && <IconButton icon={RotateCw} label={t.turn(file.name)} disabled={busy} onClick={() => images.rotate(item)} />}
                      canMove={(step) => Boolean(items[index + step])}
                      onMove={sortable ? (step) => { rows.animate(); images.place(index, index + step); refocusMove(id, step); } : undefined}
                      onRemove={() => rows.leave(index, () => {
                        images.remove(item);
                        requestAnimationFrame(() => document.getElementById('images-add')?.focus());
                      })}
                    />
                  </li>
                );
              })}
            </ol>
          </div>
          {children}
        </>
      )}
    </div>
  );
}
