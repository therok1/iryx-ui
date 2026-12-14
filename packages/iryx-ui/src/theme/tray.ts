import { tv } from './tv'

// Inner radius = tray radius − padding − border at any --iryx-radius; both variables reach cards nested in a grid too.
export const traySlots = {
  root: 'flex flex-col rounded-3xl border border-border bg-canvas p-1 text-foreground',
  header: 'flex flex-wrap items-center gap-2 px-4 py-2.5 text-sm whitespace-nowrap text-muted-foreground',
  icon: 'size-4 shrink-0 text-muted-foreground',
  actions: 'ml-auto flex flex-wrap items-center gap-2 max-sm:w-full',
  body: 'flex flex-1 gap-1 [--iryx-card-border-width:0px] [--iryx-card-radius:calc(var(--radius-3xl)-var(--spacing)-1px)] max-lg:flex-col [&>*]:rounded-(--iryx-card-radius) [&>*]:border-0 [&>*]:shadow-none',
}

export const trayTheme = tv({ slots: traySlots })

export type TraySlots = keyof typeof traySlots
