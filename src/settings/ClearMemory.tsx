import { useState } from 'react';
import ConfirmButton from '../shared/ConfirmButton';
import type { Locale } from '../shared/i18n';
import { forgetAll } from '../shared/storage';
import { texts } from './texts';

export default function ClearMemory({ locale }: { locale: Locale }) {
  const t = texts[locale];
  const [cleared, setCleared] = useState(false);
  return (
    <>
      <ConfirmButton
        label={t.clear}
        confirm={t.confirm}
        onConfirm={() => {
          forgetAll();
          // Sin elección guardada, el modo vuelve a ser el del sistema.
          document.dispatchEvent(new CustomEvent('theme-chosen', { detail: 'system' }));
          setCleared(true);
        }}
      />
      <p className="notice" role="status">{cleared ? t.cleared : ''}</p>
    </>
  );
}
