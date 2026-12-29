import { Button as ButtonPrimitive } from '@base-ui/react/button';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/shared/lib/cn';

/** The look of a button on its own, for a link that has to look like one. */
export const buttonVariants = cva(
  'inline-flex flex-none cursor-pointer items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap data-disabled:cursor-not-allowed data-disabled:opacity-60 [&_svg]:flex-none',
  {
    variants: {
      variant: {
        primary: 'bg-accent-strong not-data-disabled:hover:bg-accent-strong/85',
        outline: 'border border-line not-data-disabled:hover:bg-surface-raised',
        secondary: 'bg-surface-raised not-data-disabled:hover:bg-line',
        ghost: 'not-data-disabled:hover:bg-surface-raised',
      },
      size: {
        default: 'h-9 px-4',
        lg: 'h-10 px-4',
        'icon-sm': 'size-8',
        icon: 'size-10',
        'icon-lg': 'size-11',
      },
    },
    defaultVariants: { variant: 'primary', size: 'default' },
  },
);

type ButtonProps = ButtonPrimitive.Props & VariantProps<typeof buttonVariants>;

export function Button({ className, variant, size, ...props }: ButtonProps) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}
