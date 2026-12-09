import { tv } from './tv'

export const pageHeaderTheme = tv({
  slots: {
    root: 'flex flex-col gap-4',
    top: '',
    // Wraps instead of squeezing: actions drop below the heading when they don't fit.
    row: 'flex flex-wrap items-start justify-between gap-4',
    heading: 'flex min-w-0 flex-1 basis-64 flex-col gap-1',
    title: 'truncate text-2xl font-semibold tracking-tight text-foreground',
    description: 'text-sm text-muted-foreground',
    actions: 'flex flex-wrap items-center gap-2',
  },
  variants: {
    bordered: {
      true: { root: 'border-b border-border pb-4' },
    },
  },
  defaultVariants: {
    bordered: false,
  },
})

export type PageHeaderSlots = keyof ReturnType<typeof pageHeaderTheme>
