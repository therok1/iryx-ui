---
eyebrow: Charts
---

<script setup lang="ts">
const visits = [
  { x: 120, y: 2400, label: 'Store A' },
  { x: 180, y: 3100, label: 'Store B' },
  { x: 240, y: 4600, label: 'Store C' },
  { x: 310, y: 4200, label: 'Store D' },
  { x: 360, y: 6100, label: 'Store E' },
  { x: 420, y: 5800, label: 'Store F' },
  { x: 480, y: 7400, label: 'Store G' },
  { x: 530, y: 6900, label: 'Store H' },
  { x: 600, y: 8800, label: 'Store I' },
  { x: 650, y: 8100, label: 'Store J' },
  { x: 720, y: 9900, label: 'Store K' },
  { x: 290, y: 6800, label: 'Store L' },
]

const byPlan = [
  { x: 4, y: 22, series: 'basic' },
  { x: 6, y: 31, series: 'basic' },
  { x: 9, y: 28, series: 'basic' },
  { x: 12, y: 40, series: 'basic' },
  { x: 15, y: 37, series: 'basic' },
  { x: 8, y: 52, series: 'team' },
  { x: 14, y: 61, series: 'team' },
  { x: 18, y: 58, series: 'team' },
  { x: 22, y: 74, series: 'team' },
  { x: 26, y: 70, series: 'team' },
  { x: 20, y: 88, series: 'business' },
  { x: 28, y: 96, series: 'business' },
  { x: 33, y: 110, series: 'business' },
  { x: 38, y: 104, series: 'business' },
]

const plans = [
  { key: 'basic', name: 'Basic' },
  { key: 'team', name: 'Team' },
  { key: 'business', name: 'Business' },
]

const currency = { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 } as const
</script>

# IScatterChart

One point per observation, plotted on two numeric axes, to show whether two measures move together. Plain SVG with no charting dependency. Hovering picks the nearest point and names both of its values.

<Demo stack>
<template #demo>
<IScatterChart :data="visits" x-label="Daily visits" y-label="Revenue" :format="currency" :x-format="{}" class="w-full" label="Daily visits against revenue, by store" />
</template>

```vue
<script setup lang="ts">
const visits = [
  { x: 120, y: 2400, label: 'Store A' },
  { x: 180, y: 3100, label: 'Store B' },
  { x: 240, y: 4600, label: 'Store C' },
]
</script>

<template>
  <IScatterChart
    :data="visits"
    x-label="Daily visits"
    y-label="Revenue"
    :format="{ style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }"
    :x-format="{}"
    label="Daily visits against revenue, by store"
  />
</template>
```
</Demo>

Both axes are numbers, so both need a name: `x-label` and `y-label` head the tooltip rows and the columns of the exposed table. `format` applies to `y`, and to `x` too unless `x-format` gives it its own. A point's optional `label` titles its tooltip.

Neither axis includes zero by default, because a correlation is read by its shape. Turn on `zero` when the question is about magnitude.

## Several series

Give each point a `series` key and declare the groups in `series`, as in the other charts. A legend appears automatically.

<Demo stack>
<template #demo>
<IScatterChart :data="byPlan" :series="plans" x-label="Seats" y-label="Monthly spend" :format="currency" :x-format="{}" class="w-full" label="Seats against monthly spend, by plan" />
</template>

```vue
<script setup lang="ts">
const byPlan = [
  { x: 4, y: 22, series: 'basic' },
  { x: 8, y: 52, series: 'team' },
  { x: 20, y: 88, series: 'business' },
]

const plans = [
  { key: 'basic', name: 'Basic' },
  { key: 'team', name: 'Team' },
  { key: 'business', name: 'Business' },
]
</script>

<template>
  <IScatterChart
    :data="byPlan"
    :series="plans"
    x-label="Seats"
    y-label="Monthly spend"
    label="Seats against monthly spend, by plan"
  />
</template>
```
</Demo>

Three series at most. In a line or bar chart only neighbouring colours have to be told apart, which the palette manages for eight. In a scatter, any two groups can overlap, so every pair has to separate, and the palette only manages that for its first three colours. Past three the chart warns in development. Use small multiples instead: one chart per group, side by side, on the same axes.

A point whose `series` matches none of the declared keys is left out. A point with a missing `x` or `y` is left off the plot but stays in the table.

## Overlap

Points are slightly translucent with a hairline in the background colour, so a dense cluster reads darker instead of as one solid blob. `radius` (4px by default) sets their size.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `data` | `ScatterChartDatum[]` | `[]` | One entry per point |
| `series` | `ChartSeries[]` | — | Up to three groups, matched by each point's `series` |
| `x-label` | `string` | `'x'` | What `x` measures |
| `y-label` | `string` | `'y'` | What `y` measures |
| `height` | `number` | `240` | Rendered height in px; width fills the container |
| `ticks` | `number` | `5` | Target tick count on each axis |
| `axis` | `boolean` | `true` | Draw both axes and their gridlines |
| `zero` | `boolean` | `false` | Force zero onto both axes |
| `radius` | `number` | `4` | Point radius in px |
| `animate` | `boolean` or `{ duration, easing }` | `true` | Uncover the points left to right on the first paint |
| `legend` | `boolean` | `true` | Draw the legend; turn off to place an `IChartLegend` yourself |
| `locale` | `string` | — | Locale for every number in the chart |
| `format` | `Intl.NumberFormatOptions` | — | Options for `y`, and for `x` without `x-format` |
| `x-format` | `Intl.NumberFormatOptions` | — | Options for `x` |
| `label` | `string` | — | Accessible name for the figure |
| `unstyled` | `boolean` | — | Drop built-in classes |
| `class` | `string` | — | Merged with the built-in classes |
| `ui` | `{ root?, svg?, grid?, tick?, point?, marker?, markerRing?, tooltip?, tooltipLabel?, tooltipValue?, table? }` | — | Per-element class overrides |

## Slots

| Slot | Props | When to use it |
| --- | --- | --- |
| `underlay` | layout geometry, plus `x()` and `xTicks` | Draw behind the points: a target region, a quadrant |
| `overlay` | layout geometry, plus `x()` and `xTicks` | Draw in front: a trend line, an annotation |

## Data shape

```ts
interface ScatterChartDatum {
  x: number | null
  y: number | null
  label?: string
  series?: string
}
```

The points are hidden from assistive technology and the data is exposed as a table instead. `label` names that table.
