import { tv } from './tv'

// Inner radius = tray radius − padding, so children get xl; both variables reach cards nested in a grid too.
export const traySlots = {
  root: 'flex flex-col rounded-2xl border border-transparent bg-canvas p-1 text-foreground dark:border-border',
  header: 'flex flex-wrap items-center gap-2 px-3 py-2.5 text-sm font-medium whitespace-nowrap',
  icon: 'size-4 shrink-0 text-muted-foreground',
  actions: 'ml-auto flex flex-wrap items-center gap-2 max-sm:w-full',
  body: 'flex flex-1 gap-1 [--iryx-card-border-width:0px] [--iryx-card-radius:calc(var(--iryx-radius)*1.5)] max-lg:flex-col [&>*]:rounded-xl [&>*]:border-0 [&>*]:shadow-none',
}

export const trayTheme = tv({ slots: traySlots })

export type TraySlots = keyof typeof traySlots
