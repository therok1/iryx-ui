import { tv } from './tv'

export const alertTheme = tv({
  slots: {
    root: 'flex w-full gap-3 rounded-xl border border-border bg-background p-4 shadow-xs',
    icon: 'mt-px shrink-0 [&_svg]:size-4.5',
    content: 'min-w-0 flex-1',
    title: 'text-sm font-medium text-foreground',
    description: 'text-sm text-muted-foreground',
    actions: 'mt-3 flex flex-wrap items-center gap-2',
    close: '-m-1 shrink-0 self-start rounded-control p-1 text-muted-foreground transition-[color,background-color,border-color,box-shadow,scale] ease-out-strong outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary/50 active:scale-97 [&_svg]:size-4',
  },
  variants: {
    variant: {
      info: { icon: 'text-info' },
      success: { icon: 'text-success' },
      warning: { icon: 'text-warning' },
      danger: { icon: 'text-danger' },
    },
    withTitle: {
      true: { description: 'mt-1' },
    },
  },
  defaultVariants: {
    variant: 'info',
  },
})

export type AlertSlots = keyof ReturnType<typeof alertTheme>
