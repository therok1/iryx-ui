import { tv } from './tv'

export const codeTheme = tv({
  slots: {
    root: '',
    code: 'font-mono',
    copy: 'focus-visible:outline-ring inline-grid shrink-0 place-items-center rounded-md text-muted-foreground transition-[color,scale] ease-out-strong *:col-start-1 *:row-start-1 *:transition-[opacity,scale,filter] *:duration-200 *:ease-out-strong *:last:scale-25 *:last:opacity-0 *:last:blur-xs hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-97 data-[copied]:*:first:scale-25 data-[copied]:*:first:opacity-0 data-[copied]:*:first:blur-xs data-[copied]:*:last:scale-100 data-[copied]:*:last:opacity-100 data-[copied]:*:last:blur-none motion-reduce:*:transition-opacity [&_svg]:size-4',
  },
  variants: {
    block: {
      true: {
        root: 'relative overflow-hidden rounded-lg border border-border bg-muted',
        code: 'block overflow-x-auto py-4 pr-14 pl-4 text-sm text-foreground',
        copy: 'absolute top-2 right-2 size-7 border border-border bg-background',
      },
      false: {
        root: 'inline-flex items-center gap-1',
        code: 'rounded border border-current/25 px-1.5 py-0.5 font-mono text-[0.875em] text-current',
        copy: 'size-5 [&_svg]:size-3.5',
      },
    },
  },
  defaultVariants: {
    block: false,
  },
})

export type CodeSlots = keyof ReturnType<typeof codeTheme>
