import { tv } from './tv'

export const scatterChartTheme = tv({
  slots: {
    root: 'relative w-full text-primary',
    plot: 'relative',
    svg: 'block w-full overflow-visible',
    grid: 'stroke-border',
    tick: 'fill-muted-foreground text-xs tabular-nums',
    point: 'stroke-background stroke-1 [fill-opacity:0.7]',
    marker: 'stroke-none',
    markerRing: 'fill-background',
    hit: 'fill-transparent',
    tooltip: 'pointer-events-none absolute z-10 flex flex-col items-start gap-1 rounded-lg border border-border bg-background px-2 py-1 text-xs whitespace-nowrap text-foreground shadow-md',
    tooltipLabel: 'text-muted-foreground',
    tooltipValue: 'font-medium tabular-nums',
    table: 'sr-only',
  },
})

export type ScatterChartSlots = keyof ReturnType<typeof scatterChartTheme>
