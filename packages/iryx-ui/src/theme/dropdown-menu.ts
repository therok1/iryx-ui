import { tv } from './tv'

export const dropdownMenuTheme = tv({
  slots: {
    content: 'z-50 min-w-40 origin-(--reka-popper-transform-origin) overflow-hidden rounded-2xl border border-border bg-background p-1 text-foreground shadow-lg outline-none data-[state=closed]:animate-popover-out data-[state=open]:animate-popover-in',
    item: 'flex cursor-pointer items-center gap-2 rounded-xl px-2 py-1.5 text-sm outline-none select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground [&_svg]:size-4 [&_svg]:shrink-0',
    label: 'px-2 py-1.5 text-xs font-medium text-muted-foreground',
    header: '-mx-1 -mt-1 mb-1 border-b border-border px-3 py-2.5',
    separator: '-mx-1 my-1 h-px bg-border',
    subTrigger: 'flex cursor-default items-center gap-2 rounded-xl px-2 py-1.5 text-sm outline-none select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground data-[state=open]:bg-accent data-[state=open]:text-accent-foreground [&_svg]:size-4 [&_svg]:shrink-0',
    subContent: 'z-50 min-w-40 origin-(--reka-popper-transform-origin) overflow-hidden rounded-2xl border border-border bg-background p-1 text-foreground shadow-lg outline-none data-[state=closed]:animate-popover-out data-[state=open]:animate-popover-in',
    subTriggerIcon: 'ml-auto',
    shortcut: 'ms-auto shrink-0 ps-4 text-xs tracking-widest text-muted-foreground',
  },
  variants: {
    danger: {
      true: { item: 'text-danger data-[highlighted]:bg-danger-muted data-[highlighted]:text-danger-muted-foreground' },
    },
  },
})

export type DropdownMenuSlots = keyof ReturnType<typeof dropdownMenuTheme>
