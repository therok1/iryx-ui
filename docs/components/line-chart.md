---
eyebrow: Charts
---

<script setup lang="ts">
const monthly = [
  { label: 'Jan', value: 18200 },
  { label: 'Feb', value: 22400 },
  { label: 'Mar', value: 19800 },
  { label: 'Apr', value: 27600 },
  { label: 'May', value: 31200 },
  { label: 'Jun', value: 29900 },
  { label: 'Jul', value: 36400 },
  { label: 'Aug', value: 34100 },
]

const gappy = [
  { label: 'Jan', value: 18200 },
  { label: 'Feb', value: 22400 },
  { label: 'Mar', value: null },
  { label: 'Apr', value: 27600 },
  { label: 'May', value: 31200 },
  { label: 'Jun', value: null },
  { label: 'Jul', value: 36400 },
  { label: 'Aug', value: 34100 },
]

const byRegion = [
  { label: 'Jan', north: 8200, south: 5400, east: 3100 },
  { label: 'Feb', north: 9600, south: 6100, east: 3800 },
  { label: 'Mar', north: 9100, south: 7400, east: 4200 },
  { label: 'Apr', north: 11800, south: 8200, east: 5900 },
  { label: 'May', north: 12600, south: 9100, east: 6400 },
  { label: 'Jun', north: 14200, south: 9800, east: 7100 },
]

const regions = [
  { key: 'north', name: 'North' },
  { key: 'south', name: 'South' },
  { key: 'east', name: 'East' },
]

const flat = [
  { label: 'Mon', value: 8120 },
  { label: 'Tue', value: 8240 },
  { label: 'Wed', value: 8190 },
  { label: 'Thu', value: 8310 },
  { label: 'Fri', value: 8260 },
]

const currency = { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 } as const
</script>

# ILineChart

A line over ordered categories, in plain SVG with no charting dependency. Hovering anywhere in the plot drops a crosshair on the nearest category and marks the point.

<Demo stack>
<template #demo>
<ILineChart :data="monthly" :format="currency" class="w-full" label="Revenue by month" />
</template>

```vue
<script setup lang="ts">
const monthly = [
  { label: 'Jan', value: 18200 },
  { label: 'Feb', value: 22400 },
  { label: 'Mar', value: 19800 },
]
</script>

<template>
  <ILineChart
    :data="monthly"
    :format="{ style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }"
    label="Revenue by month"
  />
</template>
```
</Demo>

The width fills the container and `height` (240px by default) is the only dimension you set. `locale` and `format` feed one `Intl.NumberFormat`, used for the ticks and the tooltip alike.

The examples below pass `currency` as `format`:

```ts
const currency = { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }
```

## Area

`area` adds a wash beneath the line. It is ignored for multiple series.

<Demo stack>
<template #demo>
<ILineChart :data="monthly" variant="area" :format="currency" class="w-full" label="Revenue by month" />
</template>

```vue
<ILineChart :data="monthly" variant="area" :format="currency" label="Revenue by month" />
```
</Demo>

## Several series

<Demo stack>
<template #demo>
<ILineChart :data="byRegion" :series="regions" :format="currency" class="w-full" label="Revenue by month and region" />
</template>

```vue
<script setup lang="ts">
const byRegion = [
  { label: 'Jan', north: 8200, south: 5400, east: 3100 },
  { label: 'Feb', north: 9600, south: 6100, east: 3800 },
]

const regions = [
  { key: 'north', name: 'North' },
  { key: 'south', name: 'South' },
  { key: 'east', name: 'East' },
]
</script>

<template>
  <ILineChart
    :data="byRegion"
    :series="regions"
    :format="currency"
    label="Revenue by month and region"
  />
</template>
```
</Demo>

A legend appears automatically from two series up. Turn it off with `:legend="false"` only when you place an [`IChartLegend`](/components/chart-legend) yourself: colour alone cannot tell the series apart. When series come and go, give each one a `slot` so its colour stays with the entity.

## Stacked

`stacked` sits each series on top of the one before it, so the bands abut instead of overlapping and the top edge is the total. It is the multi-series answer to `area`, which stays single-series because overlapping washes muddy into a colour belonging to neither.

<Demo stack>
<template #demo>
<ILineChart :data="byRegion" :series="regions" variant="stacked" :format="currency" class="w-full" label="Revenue by month and region, stacked" />
</template>

```vue
<ILineChart
  :data="byRegion"
  :series="regions"
  variant="stacked"
  :format="currency"
  label="Revenue by month and region, stacked"
/>
```
</Demo>

Stacking reads as parts of a whole, so it carries two rules the other variants do not. The axis always includes zero, because a band's height *is* its value and measuring that from anywhere else makes the parts stop adding up. And a gap counts as no contribution rather than breaking the band — dropping every series above it by its own height would read as a fall in *their* numbers. The gap is still a gap in the exposed table, where the cell is empty rather than zero.

The tooltip reports each series' own reading, not its running total. Read the totals off the top edge.

Reach for it when the parts belong to one quantity — revenue by region, storage by bucket. When they are independent measures that happen to share an axis, keep them as lines: stacking implies a sum, and summing two unrelated numbers gives a total that means nothing.

## Where the axis starts

Zero is off by default, unlike [`IBarChart`](/components/bar-chart): the axis is fitted to the data so the shape of the line stays readable.

<Demo stack>
<template #demo>
<ILineChart :data="flat" :format="currency" class="w-full" label="Daily balance, axis fitted to the data" />
<ILineChart :data="flat" zero :format="currency" class="w-full" label="Daily balance, axis from zero" />
</template>

```vue
<ILineChart :data="balance" :format="currency" label="Daily balance, axis fitted to the data" />
<ILineChart :data="balance" zero :format="currency" label="Daily balance, axis from zero" />
```
</Demo>

Turn `zero` on when the question is about magnitude rather than movement: the first chart above draws a 2% wobble across the full height of the plot.

## Gaps

`null` is a missing reading, and the line breaks rather than bridging it.

<Demo stack>
<template #demo>
<ILineChart :data="gappy" :format="currency" class="w-full" label="Revenue by month, with two months missing" />
</template>

```vue
<ILineChart
  :data="[{ label: 'Mar', value: null }, …]"
  :format="currency"
  label="Revenue by month, with two months missing"
/>
```
</Demo>

## Bare

<Demo stack>
<template #demo>
<ILineChart :data="monthly" :axis="false" :height="120" variant="area" class="w-full" label="Revenue by month" />
</template>

```vue
<ILineChart
  :data="monthly"
  :axis="false"
  :height="120"
  variant="area"
  label="Revenue by month"
/>
```
</Demo>

For something smaller still — a trend inside a table cell or a stat tile, with no axis, tooltip or crosshair at all — use [`ISparkline`](/components/sparkline).

## Curves

`tension` bends the line between readings, from `0` for straight segments to `1` for fully rounded.

<Demo stack>
<template #demo>
<ILineChart :data="monthly" variant="area" :tension="0" :format="currency" class="w-full" label="Revenue, straight" />
<ILineChart :data="monthly" variant="area" :tension="0.6" :format="currency" class="w-full" label="Revenue, curved" />
</template>

```vue
<ILineChart :data="monthly" variant="area" :tension="0" />
<ILineChart :data="monthly" variant="area" :tension="0.6" />
```
</Demo>

It stays `0` by default, and that is a claim about the data rather than a taste. A curve says the readings run continuously into one another — true of a temperature trace, false of six monthly totals, where nothing happened *between* the points at all.

The control points are clamped to the pair of readings they sit between. An unclamped spline overshoots: between a low reading and a high one it swings past both, dipping under the smallest number in the data and over the largest. A chart that draws values nobody measured is worse than a chart with corners.

## Filling the width

Readings sit a quarter of a category clear of each edge, so the first and last markers have somewhere to sit. `flush` carries the line and its fill flat out to the edges anyway, without moving the readings, the markers, the labels or the tooltip.

<Demo stack>
<template #demo>
<ILineChart :data="monthly" variant="area" :tension="0.6" flush :format="currency" class="w-full" label="Revenue, filling the width" />
</template>

```vue
<ILineChart :data="monthly" variant="area" :tension="0.6" flush />
```
</Demo>

The extension is flat, so it never implies a value the series does not have — it holds the first and last readings level out to the edge. A series broken by a gap only extends the runs that actually reach an end of the data.

## Animation

The plot is uncovered left to right: the line and its wash share one clip, so they arrive together.

<Demo stack>
<template #demo>
<ChartReplay v-slot="{ key, animate }">
<ILineChart :key="key" :data="monthly" variant="area" :animate="animate" label="Revenue by month" class="w-full" />
</ChartReplay>
</template>

```vue
<ILineChart :data="monthly" variant="area" :animate="{ easing: 'ease-out', duration: 700 }" />

<!-- Off entirely -->
<ILineChart :data="monthly" :animate="false" />
```
</Demo>

`animate` takes `false` to switch the reveal off, or an object to tune it: `duration` in milliseconds and `easing`, one of `ease-out` (the default), `ease-in`, `ease-in-out` or `linear`.

Drawing the line on with a dash offset was tried and dropped. A dash advances along the *path* while a fill can only be uncovered along *x*, so the line and its wash drifted apart wherever the line was steep — one clip rectangle is what keeps them in step, whatever the curve.

It plays **once**, on the first paint with something to draw — not again when the data changes underneath it. A reader who has asked for reduced motion gets the finished chart with no animation at all.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `data` | `LineChartDatum[]` | `[]` | One entry per category, in order |
| `series` | `ChartSeries[]` | — | Two or more measures per category |
| `variant` | `'line' \| 'area' \| 'stacked'` | `'line'` | `area` washes under a single series; `stacked` sits several on each other |
| `tension` | `number` | `0` | Curve between readings, `0` straight to `1` rounded |
| `flush` | `boolean` | — | Carry the line and fill flat to the plot edges |
| `height` | `number` | `240` | Rendered height in px; width fills the container |
| `ticks` | `number` | `5` | Target tick count; the axis lands on round numbers |
| `axis` | `boolean` | `true` | Draw the value axis and its gridlines |
| `animate` | `boolean` or `{ duration, easing }` | `true` | Reveal on the first paint; `false` turns it off |
| `legend` | `boolean` | `true` | Draw the legend; turn off to place an `IChartLegend` yourself |
| `zero` | `boolean` | `false` | Force zero onto the axis |
| `locale` | `string` | — | Locale for every number in the chart |
| `format` | `Intl.NumberFormatOptions` | — | Options for every number in the chart |
| `label` | `string` | — | Accessible name for the figure |
| `unstyled` | `boolean` | — | Drop built-in classes |
| `class` | `string` | — | Merged with the built-in classes |
| `ui` | `{ root?, svg?, grid?, tick?, category?, line?, area?, band?, crosshair?, marker?, markerRing?, tooltip?, tooltipLabel?, tooltipValue?, table? }` | — | Per-element class overrides |

## Slots

| Slot | Props | When to use it |
| --- | --- | --- |
| `underlay` | layout geometry | Draw behind the line — a target band, a shaded period |
| `overlay` | layout geometry | Draw in front — an annotation, a threshold line |

## Data shapes

```ts
interface LineChartDatum {
  label: string
  value?: number | null
  [key: string]: unknown
}

interface ChartSeries {
  key: string
  name?: string
  slot?: number
}
```

The line is hidden from assistive technology and the data is exposed as a table instead, so a screen reader gets the numbers rather than a shape. `label` names that table.
