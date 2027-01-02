import { Menu } from 'lucide-react';
import type { ComponentProps } from 'react';

import { Button } from '@/shared/ui/button';

type MenuButtonProps = ComponentProps<typeof Button> & { 'aria-label': string };

/** ☰. What it does is up to whoever places it. */
export function MenuButton(props: MenuButtonProps) {
  return (
    <Button variant="ghost" size="icon" {...props}>
      <Menu aria-hidden className="size-5.5" />
    </Button>
  );
}
