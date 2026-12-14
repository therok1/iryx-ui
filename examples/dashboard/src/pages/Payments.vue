<script setup lang="ts">
import type { TableColumn } from 'iryx-ui'
import { CreditCardIcon, Download01Icon, Wallet01Icon } from '@hugeicons/core-free-icons'
import { useToast } from 'iryx-ui'
import { computed, reactive, ref } from 'vue'
import { formatDay, formatMoney, payments, paymentVariant } from '../data'

function sum(status: string): string {
  const cents = payments
    .filter(row => row.status === status)
    .reduce((total, row) => total + Math.round(Number(row.amount) * 100), 0)
  return formatMoney((cents / 100).toFixed(2))
}

const count = (status: string) => payments.filter(row => row.status === status).length

const summary = computed(() => [
  { label: 'Received', value: sum('succeeded'), hint: `${count('succeeded')} payments`, delta: 8.2 },
  { label: 'Pending', value: sum('pending'), hint: `${count('pending')} clearing`, delta: undefined },
  { label: 'Failed', value: sum('failed'), hint: `${count('failed')} to retry`, delta: undefined },
])

const { success } = useToast()

const exporting = ref(false)
const exportOptions = reactive({ range: 'month', format: 'csv' })

const ranges = [
  { label: 'This month', value: 'month' },
  { label: 'Last three months', value: 'quarter' },
  { label: 'This year', value: 'year' },
]

const formats = [
  { label: 'CSV', value: 'csv', description: 'Opens in any spreadsheet.' },
  { label: 'Excel', value: 'xlsx', description: 'Keeps number formats.' },
]

function runExport(close: () => void) {
  success(`Export started as ${exportOptions.format.toUpperCase()}`)
  close()
}

const columns: TableColumn[] = [
  { key: 'invoice', label: 'Invoice', width: '8rem' },
  { key: 'customer', label: 'Customer' },
  { key: 'method', label: 'Method', width: '9rem' },
  { key: 'at', label: 'Date', width: '9rem' },
  { key: 'amount', label: 'Amount', numeric: true, width: '8rem' },
  { key: 'status', label: 'Status', align: 'center', width: '7rem' },
]
</script>

<template>
  <div class="@container flex flex-col gap-4">
    <IPageHeader title="Payments" description="Money received against invoices this month." class="mb-2">
      <template #actions>
        <IButton variant="outline" size="sm" @click="exporting = true">
          <IIcon :icon="Download01Icon" data-icon="inline-start" />
          Export
        </IButton>
      </template>
    </IPageHeader>

    <ITray label="August" :icon="Wallet01Icon">
      <div class="grid flex-1 gap-1 @2xl:grid-cols-3">
        <ICard v-for="stat in summary" :key="stat.label" padding="md">
          <IStat :label="stat.label" :value="stat.value" :delta="stat.delta" :hint="stat.hint" delta-placement="hint" />
        </ICard>
      </div>
    </ITray>

    <ITray label="All payments" :icon="CreditCardIcon">
      <ICard padding="none" class="flex-1 overflow-hidden">
        <ITable
          :rows="payments"
          :columns="columns"
          row-key="id"
          label="Payments"
          :ui="{ table: '[&_th:first-child]:pl-6 [&_td:first-child]:pl-6 [&_th:last-child]:pr-6 [&_td:last-child]:pr-6' }"
        >
          <template #cell-at="{ row }">
            {{ formatDay(row.at) }}
          </template>
          <template #cell-amount="{ row }">
            {{ formatMoney(row.amount) }}
          </template>
          <template #cell-status="{ row }">
            <IBadge :variant="paymentVariant[row.status as keyof typeof paymentVariant]" size="sm" class="capitalize">
              {{ row.status }}
            </IBadge>
          </template>
        </ITable>
      </ICard>
    </ITray>

    <IDialog v-model:open="exporting" title="Export payments" description="Download a file of every payment in the chosen period." size="sm">
      <div class="flex flex-col gap-4">
        <IFormField name="range" label="Period">
          <ISelect v-model="exportOptions.range" :items="ranges" />
        </IFormField>
        <IFormField name="format" label="Format">
          <IRadioGroup v-model="exportOptions.format" :items="formats" variant="card" />
        </IFormField>
      </div>

      <template #footer="{ close }">
        <IButton variant="outline" @click="close()">
          Cancel
        </IButton>
        <IButton @click="runExport(close)">
          Export
        </IButton>
      </template>
    </IDialog>
  </div>
</template>
