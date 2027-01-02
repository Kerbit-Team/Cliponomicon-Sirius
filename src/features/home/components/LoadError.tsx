import { t } from '@/shared/i18n';
import { Button } from '@/shared/ui/button';

import { SectionNotice } from './SectionNotice';

interface LoadErrorProps {
  onRetry: () => void;
  isRetrying: boolean;
}

/** The clips of a section could not be shown. */
export function LoadError({ onRetry, isRetrying }: LoadErrorProps) {
  return (
    <SectionNotice>
      <p role="alert" className="flex-1">
        {t('home.loadError.body')}
      </p>
      <Button
        variant="outline"
        disabled={isRetrying}
        focusableWhenDisabled
        onClick={onRetry}
        className="font-medium"
      >
        {t('home.loadError.retry')}
      </Button>
    </SectionNotice>
  );
}
