import { CheckCheck } from 'lucide-react';
import { useId, useRef } from 'react';

import { t } from '@/shared/i18n';

interface MarkAllSeenProps {
  onConfirm: () => void;
  isPending: boolean;
}

/**
 * The button of Recomendados that marks the whole library as seen. It asks first, because the
 * backend does not say which clips it marked and so nothing can take it back.
 */
export function MarkAllSeen({ onConfirm, isPending }: MarkAllSeenProps) {
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        disabled={isPending}
        title={t('home.recommended.markAll')}
        className="flex cursor-pointer items-center justify-center gap-2 rounded-full border-line font-medium hover:bg-surface-raised disabled:cursor-wait disabled:opacity-60 max-md:size-11 md:h-9 md:border md:px-3.5"
      >
        <CheckCheck aria-hidden className="size-5 md:size-4.5" />
        <span className="max-md:sr-only">{t('home.recommended.markAll')}</span>
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        className="m-auto w-[min(100%-2rem,26rem)] rounded-2xl bg-surface-raised p-6 text-content backdrop:bg-black/60"
      >
        {/* Both buttons close it, and the focus returns to the one that opened it. */}
        <form method="dialog">
          <h3 id={titleId} className="text-lg font-bold">
            {t('home.recommended.confirm.title')}
          </h3>
          <p className="mt-2 text-content-muted">{t('home.recommended.confirm.body')}</p>
          <div className="mt-6 flex flex-wrap justify-end gap-3 font-semibold">
            <button className="h-10 cursor-pointer rounded-full border border-line px-4 hover:bg-line">
              {t('home.recommended.confirm.cancel')}
            </button>
            <button
              onClick={onConfirm}
              className="h-10 cursor-pointer rounded-full bg-accent-strong px-4 hover:bg-accent-strong/85"
            >
              {t('home.recommended.confirm.accept')}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
