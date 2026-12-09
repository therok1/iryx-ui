import { tv } from './tv'

export const buttonGroupTheme = tv({
  base: 'isolate inline-flex [&>*]:relative [&>*:focus-visible]:z-10 [&>*:hover]:z-10',
  variants: {
    // Pill ends turn a stack into a capsule; soften to 2xl.
    orientation: {
      // A trailing square is a split-button menu: tuck it against the label.
      horizontal: '[&>*:has(+[data-square]:last-child)]:pr-2.5 [&>*:not(:first-child)]:-ml-px [&>*:not(:first-child)]:rounded-l-none [&>*:not(:last-child)]:rounded-r-none [&>[data-square]:last-child:not(:first-child)]:w-auto [&>[data-square]:last-child:not(:first-child)]:pr-2.5 [&>[data-square]:last-child:not(:first-child)]:pl-1.5',
      vertical: 'flex-col [&>*]:rounded-2xl [&>*:not(:first-child)]:-mt-px [&>*:not(:first-child)]:rounded-t-none [&>*:not(:last-child)]:rounded-b-none',
    },
    block: {
      true: 'flex w-full [&>*]:flex-1',
    },
  },
  defaultVariants: {
    orientation: 'horizontal',
  },
})

export type ButtonGroupVariants = Parameters<typeof buttonGroupTheme>[0]
