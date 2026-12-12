import { tv } from './tv'

export const sidebarTheme = tv({
  slots: {
    root: 'flex h-full flex-col gap-2 overflow-hidden border-border bg-background text-foreground transition-[width] duration-200 ease-in-out-strong',
    header: 'flex shrink-0 items-center gap-2 px-3 py-3',
    nav: 'flex min-h-0 flex-1 flex-col gap-4 overflow-x-hidden overflow-y-auto p-2',
    footer: 'flex shrink-0 items-center gap-2 border-t border-border px-2 py-3',
    section: 'flex flex-col gap-1',
    sectionLabel: 'h-5.5 overflow-hidden px-2 pt-1 pb-0.5 text-xs font-medium tracking-wide whitespace-nowrap text-muted-foreground uppercase transition-[height,padding,opacity] duration-200 ease-in-out-strong',
    link: 'group/link relative flex w-full cursor-pointer items-center gap-3 rounded-control border border-transparent px-3 py-2 text-sm font-medium text-muted-foreground no-underline transition-[color,background-color,border-color,box-shadow] outline-none select-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-primary/50 data-[active]:bg-accent data-[active]:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0',
    linkLabel: 'flex-1 truncate text-left transition-opacity duration-200 ease-in-out-strong',
    linkInitial: 'flex size-4 shrink-0 items-center justify-center text-xs leading-none font-semibold',
    linkBadge: 'ml-auto shrink-0 transition-opacity duration-200 ease-in-out-strong',
    groupIcon: 'ml-auto size-4 shrink-0 transition-[rotate] duration-200 ease-out-strong group-data-[state=open]/link:rotate-90',
    groupContent: 'group/collapsible overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down',
    groupInner: 'iryx-sidebar-submenu mt-1 flex flex-col gap-1 border-l border-border group-data-[state=closed]/collapsible:animate-collapsible-content-out group-data-[state=open]/collapsible:animate-collapsible-content-in',
  },
  variants: {
    side: {
      left: { root: 'border-r' },
      right: { root: 'border-l' },
    },
    // On the shell's grey canvas the active row is a white pill.
    inShell: {
      true: {
        root: 'border-0 bg-transparent',
        footer: 'border-0',
        link: 'text-foreground hover:bg-foreground/5 data-[active]:border-border data-[active]:bg-background',
      },
    },
    collapsed: {
      true: {
        // Wide enough to centre the icon at its expanded inset, so it never moves.
        root: 'w-14.5',
        header: 'justify-center px-0',
        footer: 'justify-center px-0',
        link: 'overflow-hidden',
        linkLabel: 'opacity-0',
        linkBadge: 'opacity-0',
        sectionLabel: 'h-0 py-0 opacity-0',
        groupIcon: 'hidden',
      },
      false: { root: 'w-64' },
    },
  },
  defaultVariants: {
    side: 'left',
    collapsed: false,
    inShell: false,
  },
})

export type SidebarSlots = keyof ReturnType<typeof sidebarTheme>
