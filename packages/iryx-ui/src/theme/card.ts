import { tv } from './tv'

export const cardTheme = tv({
  slots: {
    root: 'rounded-(--iryx-card-radius,calc(var(--iryx-radius)*2)) text-foreground',
    header: 'flex flex-col gap-1.5',
    title: 'text-base/snug font-semibold',
    description: 'text-sm text-muted-foreground',
    body: '',
    footer: 'flex items-center gap-2',
  },
  variants: {
    variant: {
      outline: { root: 'border-(length:--iryx-card-border-width,1px) border-border bg-background' },
      soft: { root: 'bg-muted' },
    },
    padding: {
      none: {},
      sm: { root: 'p-4', header: 'mb-3', footer: 'mt-3' },
      md: { root: 'p-6', header: 'mb-4', footer: 'mt-4' },
      lg: { root: 'p-8', header: 'mb-6', footer: 'mt-6' },
    },
  },
  defaultVariants: {
    variant: 'outline',
    padding: 'md',
  },
})

export type CardSlots = keyof ReturnType<typeof cardTheme>
