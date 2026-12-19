import { tv } from './tv'

export const pricingCardTheme = tv({
  slots: {
    root: '',
    header: 'flex items-center justify-between gap-2',
    name: 'font-medium',
    price: 'flex items-baseline gap-1.5',
    amount: 'text-4xl font-semibold tracking-tight tabular-nums',
    priceSkeleton: 'inline-block h-lh w-32 rounded-md align-top',
    period: 'text-sm text-muted-foreground',
    description: 'mt-2 text-sm text-pretty text-muted-foreground',
    features: 'mt-6 flex flex-col gap-2.5',
    feature: 'flex items-start gap-2 text-sm',
    featureIcon: 'mt-0.5 size-4 shrink-0 text-primary',
  },
  variants: {
    featured: {
      // The outline covers the border exactly, and survives ITray stripping it.
      true: { root: 'border-primary shadow-md ring-1 ring-primary/20 outline-1 -outline-offset-1 outline-primary' },
      false: { root: 'shadow-xs' },
    },
  },
  defaultVariants: {
    featured: false,
  },
})

export type PricingCardSlots = keyof ReturnType<typeof pricingCardTheme>
