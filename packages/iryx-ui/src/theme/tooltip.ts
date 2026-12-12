import { tv } from './tv'

export const tooltipTheme = tv({
  slots: {
    content: 'z-50 max-w-xs origin-(--reka-popper-transform-origin) rounded-lg bg-foreground px-2.5 py-1.5 text-xs text-background shadow-md data-[state=closed]:animate-popover-out data-[state=delayed-open]:animate-popover-in',
    arrow: 'fill-foreground',
  },
})

export type TooltipSlots = keyof ReturnType<typeof tooltipTheme>
