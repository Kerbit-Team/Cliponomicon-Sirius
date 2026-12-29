import { CheckCheck } from 'lucide-react';

import { t } from '@/shared/i18n';
import { Button } from '@/shared/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from '@/shared/ui/dialog';

interface MarkSeenButtonProps {
  onConfirm: () => void;
  isPending: boolean;
  className?: string | undefined;
}

/**
 * Marks as seen the clips beside it. It asks first, because nothing in the interface takes it
 * back.
 */
export function MarkSeenButton({ onConfirm, isPending, className }: MarkSeenButtonProps) {
  return (
    <Dialog>
      <DialogTrigger
        className={className}
        render={
          <Button
            variant="outline"
            disabled={isPending}
            // It is where the focus comes back to from the dialog.
            focusableWhenDisabled
            className="font-medium max-md:size-11 max-md:border-0 max-md:px-0"
          />
        }
      >
        <CheckCheck aria-hidden className="size-5 md:size-4.5" />
        <span className="max-md:sr-only">{t('clips.markSeen.action')}</span>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>{t('clips.markSeen.confirm.title')}</DialogTitle>
        <DialogDescription>{t('clips.markSeen.confirm.body')}</DialogDescription>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" size="lg" />}>
            {t('clips.markSeen.confirm.cancel')}
          </DialogClose>
          <DialogClose onClick={onConfirm} render={<Button size="lg" />}>
            {t('clips.markSeen.confirm.accept')}
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
