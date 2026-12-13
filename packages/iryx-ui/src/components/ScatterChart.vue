<script setup lang="ts">
import type { ClassValue } from '../class-value'
import type { ChartSeries } from '../composables/cartesian'
import type { ChartAnimate } from '../composables/chart-reveal'
import type { SparseValue } from '../composables/scale'
import { computed, ref, useId } from 'vue'
import { ALL_PAIRS_SLOTS, AXIS_GAP, cartesianLayout, CHAR_WIDTH, clampTooltip, seriesColor, slotOf, warnOnSlotOverflow } from '../composables/cartesian'
import { useChartAnimation, useChartReveal } from '../composables/chart-reveal'
import { useElementSize } from '../composables/element-size'
import { extent, linearScale, niceTicks } from '../composables/scale'
import { useIryxUiConfig } from '../config'
import { scatterChartTheme } from '../theme/scatter-chart'
import ChartLegend from './ChartLegend.vue'

/** One point. A missing `x` or `y` leaves it off the plot but keeps it in the table. */
export interface ScatterChartDatum {
  x: SparseValue
  y: SparseValue
  /** Names the point in the tooltip and the exposed table. */
  label?: string
  /** The `key` of the series this point belongs to. Ignored without `series`. */
  series?: string
}

export interface ScatterChartProps {
  data?: readonly ScatterChartDatum[]
  /**
   * Groups of points, matched by each point's `series`. Omit for one group.
   * Three at most: any two groups can overlap in a scatter, and only the
   * first three palette colours stay apart when every pair can touch.
   */
  series?: readonly ChartSeries[]
  /** What `x` measures; names the axis in the tooltip and the table. */
  xLabel?: string
  /** What `y` measures. */
  yLabel?: string
  /** Rendered height in px. Width always fills the container. */
  height?: number
  /** Target tick count on each axis. The axes land on round numbers, so this is a hint. */
  ticks?: number
  /** Drop both axes and their gridlines. */
  axis?: boolean
  /** Force zero onto both axes. Off by default: a correlation is read by its shape. */
  zero?: boolean
  /** Point radius in px. */
  radius?: number
  /** Uncover the points left to right on the first paint. */
  animate?: ChartAnimate
  /** Drop the legend, e.g. to place an `IChartLegend` yourself. */
  legend?: boolean
  locale?: string
  /** Number format for `y`, and for `x` unless `xFormat` is set. */
  format?: Intl.NumberFormatOptions
  xFormat?: Intl.NumberFormatOptions
  /** Accessible name for the figure, and the caption of the table that carries its data. */
  label?: string
  unstyled?: boolean
  class?: ClassValue
  ui?: Partial<Record<
    'root' | 'svg' | 'grid' | 'tick' | 'point' | 'marker' | 'markerRing'
    | 'tooltip' | 'tooltipLabel' | 'tooltipValue' | 'table',
    string
  >>
}

const props = withDefaults(defineProps<ScatterChartProps>(), {
  data: () => [],
  xLabel: 'x',
  yLabel: 'y',
  height: 240,
  ticks: 5,
  axis: true,
  zero: false,
  radius: 4,
  animate: true,
  legend: true,
  unstyled: undefined,
})

const config = useIryxUiConfig()
const isUnstyled = computed(() => props.unstyled ?? config.unstyled)

const root = ref<HTMLElement>()
const { width } = useElementSize(root)

const yFormatter = computed(() => new Intl.NumberFormat(props.locale, props.format))
const xFormatter = computed(() => new Intl.NumberFormat(props.locale, props.xFormat ?? props.format))
const formatY = (value: number) => yFormatter.value.format(value)
const formatX = (value: number) => xFormatter.value.format(value)

const series = computed<ChartSeries[]>(() => {
  const declared = props.series?.length ? [...props.series] : [{ key: '' }]
  warnOnSlotOverflow(declared.length, ALL_PAIRS_SLOTS)
  return declared
})

const isMulti = computed(() => series.value.length > 1)
const showLegend = computed(() => props.legend && (isMulti.value || series.value[0]!.name != null))

function finite(value: SparseValue): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

function seriesIndexOf(datum: ScatterChartDatum): number {
  return props.series?.length ? series.value.findIndex(entry => entry.key === datum.series) : 0
}

const xAxis = computed(() => {
  const span = extent(props.data.map(datum => datum.x))
  if (!span)
    return niceTicks(0, 1, props.ticks)
  return niceTicks(props.zero ? Math.min(0, span[0]) : span[0], props.zero ? Math.max(0, span[1]) : span[1], props.ticks)
})

/** x ticks are centred on their gridline, so half the last label hangs past the plot unless it stops short. */
const rightPad = computed(() => props.axis
  ? Math.ceil(Math.max(...xAxis.value.ticks.map(tick => formatX(tick).length)) * CHAR_WIDTH / 2)
  : 0)

const layout = computed(() => cartesianLayout({
  values: props.data.map(datum => datum.y),
  categories: 0,
  longestLabel: 0,
  width: Math.max(width.value - rightPad.value, 0),
  height: props.height,
  tickCount: props.ticks,
  showAxis: props.axis,
  formatTick: formatY,
  includeZero: props.zero,
}))

const x = computed(() => linearScale(
  [xAxis.value.min, xAxis.value.max],
  [layout.value.plot.left, layout.value.plot.left + layout.value.plot.width],
))

const geometry = computed(() => ({ ...layout.value, x: x.value, xTicks: xAxis.value.ticks }))

function round(value: number): number {
  return Math.round(value * 100) / 100
}

const points = computed(() => {
  if (!width.value)
    return []
  return props.data.flatMap((datum, index) => {
    const seriesIndex = seriesIndexOf(datum)
    if (!finite(datum.x) || !finite(datum.y) || seriesIndex < 0)
      return []
    return [{
      index,
      cx: round(x.value(datum.x)),
      cy: round(layout.value.y(datum.y)),
      color: seriesColor(slotOf(series.value[seriesIndex]!, seriesIndex)),
      seriesIndex,
    }]
  })
})

/** How far from a point the pointer can be and still pick it. */
const HOVER_REACH = 24

const hovered = ref<number>()
const svg = ref<SVGSVGElement>()

// ponytail: linear scan per pointermove, fine to the couple of thousand points SVG handles anyway
function pick(event: PointerEvent): void {
  const box = svg.value!.getBoundingClientRect()
  const px = event.clientX - box.left
  const py = event.clientY - box.top
  let best: number | undefined
  let bestDistance = HOVER_REACH ** 2
  for (const point of points.value) {
    const distance = (point.cx - px) ** 2 + (point.cy - py) ** 2
    if (distance <= bestDistance) {
      best = point.index
      bestDistance = distance
    }
  }
  hovered.value = best
}

const marker = computed(() => points.value.find(point => point.index === hovered.value))

const tooltip = computed(() => {
  const point = marker.value
  if (!point)
    return undefined
  const datum = props.data[point.index]!
  const entry = series.value[point.seriesIndex]!
  const title = [datum.label, isMulti.value ? (entry.name ?? entry.key) : undefined].filter(Boolean).join(' · ')
  const rows = [
    { name: props.xLabel, value: formatX(datum.x as number) },
    { name: props.yLabel, value: formatY(datum.y as number) },
  ]
  const widest = Math.max(title.length, ...rows.map(row => row.name.length + row.value.length + 2))
  return {
    title,
    rows,
    color: point.color,
    x: clampTooltip(point.cx, 'x'.repeat(widest), width.value),
    y: point.cy - props.radius,
  }
})

const hasLabels = computed(() => props.data.some(datum => datum.label != null))

function cell(value: SparseValue, format: (value: number) => string): string {
  return finite(value) ? format(value) : '—'
}

const plotClipId = `iryx-scatter-clip-${useId()}`

const animation = useChartAnimation(computed(() => props.animate))
const ready = computed(() => points.value.length > 0)
const { revealed } = useChartReveal(ready, animation)

/** Grown by the radius on every side, so a point on the plot edge is not cut in half. */
const clipRect = computed(() => {
  const { plot } = layout.value
  const bleed = props.radius + 2
  return {
    x: plot.left - bleed,
    y: plot.top - bleed,
    width: plot.width + bleed * 2,
    height: plot.height + bleed * 2,
    style: {
      transform: `scaleX(${revealed.value ? 1 : 0})`,
      transformOrigin: `${plot.left - bleed}px 0px`,
      transition: `transform ${animation.value.duration}ms ${animation.value.css}`,
    },
  }
})

const theme = computed(() => scatterChartTheme())

function slotClass(slot: keyof NonNullable<ScatterChartProps['ui']>, extra?: ClassValue) {
  const override = props.ui?.[slot]
  return isUnstyled.value ? [override, extra] : theme.value[slot]({ class: [override, extra] })
}
</script>

<template>
  <div
    ref="root"
    :role="props.label ? 'figure' : undefined"
    :aria-label="props.label"
    :class="slotClass('root', props.class)"
  >
    <ChartLegend v-if="showLegend" :series="series" :unstyled="props.unstyled" :class="isUnstyled ? undefined : 'pb-4'" />

    <div :class="isUnstyled ? undefined : theme.plot()">
      <svg
        ref="svg"
        :width="width"
        :height="props.height"
        :viewBox="`0 0 ${width} ${props.height}`"
        aria-hidden="true"
        :class="slotClass('svg')"
      >
        <template v-if="props.axis">
          <g v-for="tick in layout.ticks" :key="`y-${tick}`">
            <line
              :x1="layout.plot.left"
              :y1="layout.y(tick)"
              :x2="layout.plot.left + layout.plot.width"
              :y2="layout.y(tick)"
              stroke-width="1"
              :class="slotClass('grid')"
            />
            <text
              :x="layout.plot.left - AXIS_GAP"
              :y="layout.y(tick)"
              text-anchor="end"
              dominant-baseline="middle"
              :class="slotClass('tick')"
            >
              {{ formatY(tick) }}
            </text>
          </g>
          <g v-for="tick in xAxis.ticks" :key="`x-${tick}`">
            <line
              :x1="x(tick)"
              :y1="layout.plot.top"
              :x2="x(tick)"
              :y2="layout.plot.top + layout.plot.height"
              stroke-width="1"
              :class="slotClass('grid')"
            />
            <text
              :x="x(tick)"
              :y="layout.plot.top + layout.plot.height + 14"
              text-anchor="middle"
              :class="slotClass('tick')"
            >
              {{ formatX(tick) }}
            </text>
          </g>
        </template>

        <slot name="underlay" v-bind="geometry" />

        <defs>
          <clipPath :id="plotClipId">
            <rect :x="clipRect.x" :y="clipRect.y" :width="clipRect.width" :height="clipRect.height" :style="clipRect.style" />
          </clipPath>
        </defs>

        <g :clip-path="`url(#${plotClipId})`">
          <circle
            v-for="point in points"
            :key="`point-${point.index}`"
            :cx="point.cx"
            :cy="point.cy"
            :r="props.radius"
            :style="{ fill: point.color }"
            :class="slotClass('point')"
          />
        </g>

        <slot name="overlay" v-bind="geometry" />

        <template v-if="marker">
          <circle :cx="marker.cx" :cy="marker.cy" :r="props.radius + 2" :class="slotClass('markerRing')" />
          <circle :cx="marker.cx" :cy="marker.cy" :r="props.radius" :style="{ fill: marker.color }" :class="slotClass('marker')" />
        </template>

        <rect
          :x="layout.plot.left"
          :y="layout.plot.top"
          :width="layout.plot.width"
          :height="layout.plot.height"
          :class="isUnstyled ? undefined : theme.hit()"
          @pointermove="pick"
          @pointerleave="hovered = undefined"
        />
      </svg>

      <div
        v-if="tooltip"
        :class="slotClass('tooltip')"
        :style="{ left: `${tooltip.x}px`, top: `${tooltip.y}px`, transform: 'translate(-50%, -100%) translateY(-8px)' }"
      >
        <span v-if="tooltip.title" class="flex items-center gap-1.5">
          <span class="size-2 shrink-0 rounded-full" :style="{ background: tooltip.color }" />
          <span :class="slotClass('tooltipLabel')">{{ tooltip.title }}</span>
        </span>
        <span v-for="row in tooltip.rows" :key="row.name" class="flex items-center gap-1.5">
          <span :class="slotClass('tooltipLabel')">{{ row.name }}</span>
          <span :class="slotClass('tooltipValue')">{{ row.value }}</span>
        </span>
      </div>
    </div>

    <div :class="slotClass('table')">
      <table>
        <caption>{{ props.label }}</caption>
        <thead>
          <tr>
            <th v-if="hasLabels" scope="col">
              Point
            </th>
            <th v-if="isMulti" scope="col">
              Series
            </th>
            <th scope="col">
              {{ props.xLabel }}
            </th>
            <th scope="col">
              {{ props.yLabel }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(datum, index) in props.data" :key="`row-${index}`">
            <th v-if="hasLabels" scope="row">
              {{ datum.label }}
            </th>
            <td v-if="isMulti">
              {{ series.find(entry => entry.key === datum.series)?.name ?? datum.series }}
            </td>
            <td>{{ cell(datum.x, formatX) }}</td>
            <td>{{ cell(datum.y, formatY) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
