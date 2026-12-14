<script setup lang="ts">
import { Calendar03Icon, ChartBarLineIcon, PercentCircleIcon } from '@hugeicons/core-free-icons'
import { monthly } from '../data'

const euro = { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 } as const
const whole = new Intl.NumberFormat('en-IE', euro)

const series = [
  { key: 'invoiced', name: 'Invoiced' },
  { key: 'collected', name: 'Collected' },
]

const invoiced = monthly.reduce((total, row) => total + row.invoiced, 0)
const collected = monthly.reduce((total, row) => total + row.collected, 0)
const rate = (part: number, of: number) => Math.round((part / of) * 100)

const summary = [
  { label: 'Invoiced', value: whole.format(invoiced), delta: 11.4, hint: 'vs. previous half' },
  { label: 'Collected', value: whole.format(collected), delta: 9.8, hint: 'vs. previous half' },
  { label: 'Collection rate', value: `${rate(collected, invoiced)}%`, delta: -1.3, hint: 'of everything invoiced' },
  { label: 'Days to pay', value: '27 days', delta: -4, hint: 'median', trend: 'up' as const },
]

const months = monthly.map(row => ({ ...row, rate: rate(row.collected, row.invoiced) }))
const monthMax = Math.max(...monthly.map(row => row.collected))
</script>

<template>
  <div class="@container flex flex-col gap-4">
    <IPageHeader title="Reports" description="Six months of invoicing, and how quickly it turns into cash." class="mb-2">
      <template #actions>
        <IButton variant="outline" size="sm">
          <IIcon :icon="Calendar03Icon" data-icon="inline-start" />
          Mar – Aug 2026
        </IButton>
      </template>
    </IPageHeader>

    <ITray label="Last six months" :icon="PercentCircleIcon">
      <div class="grid flex-1 gap-1 @xl:grid-cols-2 @5xl:grid-cols-4">
        <ICard v-for="stat in summary" :key="stat.label" padding="md">
          <IStat :label="stat.label" :value="stat.value" :delta="stat.delta" :trend="stat.trend" :hint="stat.hint" delta-placement="hint" />
        </ICard>
      </div>
    </ITray>

    <ITray label="Invoiced vs. collected" :icon="ChartBarLineIcon" :ui="{ body: '@max-4xl:flex-col' }">
      <ICard padding="md" class="flex-2">
        <IBarChart
          :data="monthly"
          :series="series"
          :height="260"
          locale="en-IE"
          :format="euro"
          label="Invoiced and collected per month"
        />
      </ICard>

      <ICard padding="md" class="flex flex-1 flex-col">
        <p class="text-sm font-medium">
          Collection rate
        </p>
        <p class="text-xs text-muted-foreground">
          Share of each month's invoices paid
        </p>
        <IStat delta-placement="hint" :value="`${rate(collected, invoiced)}%`" :delta="-1.3" hint="vs. previous half" class="mt-6" />
        <ISeparator class="my-5" />
        <ul class="space-y-3 text-xs">
          <li v-for="row in months" :key="row.label" class="grid grid-cols-[2.5rem_1fr_2.5rem] items-center gap-3">
            <span class="text-muted-foreground">{{ row.label }}</span>
            <IProgress :model-value="row.collected" :max="monthMax" :variant="row.rate >= 95 ? 'success' : 'primary'" size="sm" :label="`${row.label}, ${whole.format(row.collected)} collected`" :ui="{ label: 'sr-only' }" />
            <span class="text-right font-medium tabular-nums">{{ row.rate }}%</span>
          </li>
        </ul>
      </ICard>
    </ITray>
  </div>
</template>
