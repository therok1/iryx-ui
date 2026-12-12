import { tv } from './tv'

export const toolbarTheme = tv({
  slots: {
    root: 'flex items-center gap-1 rounded-control border border-border bg-background p-1 shadow-field',
    separator: 'shrink-0 bg-border',
  },
  variants: {
    orientation: {
      horizontal: { separator: 'mx-1 h-5 w-px' },
      vertical: { root: 'flex-col items-stretch rounded-2xl', separator: 'my-1 h-px w-full' },
    },
    bare: {
      true: { root: 'rounded-none border-0 bg-transparent p-0 shadow-none' },
    },
  },
  defaultVariants: {
    orientation: 'horizontal',
  },
})

export type ToolbarSlots = keyof ReturnType<typeof toolbarTheme>
