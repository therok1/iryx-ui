import { tv } from './tv'

export const dialogTheme = tv({
  slots: {
    overlay: 'fixed inset-0 z-50 bg-black/30 data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in',
    content: 'fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-var(--spacing)*8)] w-[calc(100vw-var(--spacing)*8)] -translate-1/2 flex-col gap-4 overscroll-contain rounded-2xl border border-border bg-background p-6 text-foreground shadow-lg outline-none data-[state=closed]:animate-dialog-out data-[state=open]:animate-dialog-in',
    header: 'flex flex-col gap-1',
    title: 'flex items-center gap-2 text-base leading-none font-semibold',
    icon: 'size-4 shrink-0 text-muted-foreground',
    description: 'text-sm text-muted-foreground',
    // `contents` so the default variant lays body and footer out as direct children of the content.
    panel: 'contents',
    body: '-m-1 min-h-0 flex-1 overflow-y-auto p-1',
    footer: 'flex flex-wrap items-center justify-end gap-2',
    close: 'absolute top-4 right-4 rounded-lg p-1 text-muted-foreground transition-[color,background-color,border-color,box-shadow] outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-primary/50 [&_svg]:size-4',
  },
  variants: {
    variant: {
      default: {},
      // Inner panel radius = tray radius − p-1 − border; fill contrast alone separates it, so no border of its own.
      tray: {
        content: 'gap-0 rounded-3xl bg-canvas p-1',
        header: 'px-4 pt-1.5 pr-10 pb-2.5',
        title: 'text-sm font-normal text-muted-foreground',
        panel: 'flex min-h-0 flex-1 flex-col gap-4 rounded-[calc(var(--radius-3xl)-var(--spacing)-1px)] bg-background p-6',
        close: 'top-2.5 right-2.5 hover:bg-background',
      },
    },
    size: {
      sm: { content: 'sm:max-w-sm' },
      md: { content: 'sm:max-w-md' },
      lg: { content: 'sm:max-w-lg' },
      xl: { content: 'sm:max-w-2xl' },
    },
  },
  defaultVariants: {
    variant: 'default',
    size: 'md',
  },
})

export type DialogSlots = keyof ReturnType<typeof dialogTheme>
