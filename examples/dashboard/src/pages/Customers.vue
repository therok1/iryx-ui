<script setup lang="ts">
import { Mail01Icon, UserGroupIcon } from '@hugeicons/core-free-icons'
import { computed } from 'vue'
import { formatMoney, invoices } from '../data'

const customers = computed(() => {
  const byName = new Map<string, { name: string, email: string, cents: number, count: number, overdue: number }>()

  for (const invoice of invoices) {
    const entry = byName.get(invoice.customer.name) ?? {
      name: invoice.customer.name,
      email: invoice.customer.email,
      cents: 0,
      count: 0,
      overdue: 0,
    }
    entry.cents += Math.round(Number(invoice.total) * 100)
    entry.count += 1
    if (invoice.status === 'overdue')
      entry.overdue += 1
    byName.set(invoice.customer.name, entry)
  }

  return [...byName.values()].sort((a, b) => b.cents - a.cents)
})
</script>

<template>
  <div class="flex flex-col gap-6">
    <IPageHeader title="Customers" :description="`${customers.length} accounts billed this quarter.`" />

    <ITray label="Accounts" :icon="UserGroupIcon">
      <ICard padding="none" class="flex-1 overflow-hidden">
        <ul class="divide-y divide-border">
          <li v-for="customer in customers" :key="customer.name" class="flex flex-wrap items-center gap-x-4 gap-y-2 px-6 py-4">
            <IAvatar :name="customer.name" class="bg-muted" />

            <div class="min-w-0 flex-1">
              <p class="flex items-center gap-2 truncate text-sm font-medium">
                {{ customer.name }}
                <IBadge v-if="customer.overdue" variant="danger" size="sm">
                  {{ customer.overdue }} overdue
                </IBadge>
              </p>
              <p class="truncate text-sm text-muted-foreground">
                {{ customer.email }}
              </p>
            </div>

            <span class="w-20 text-xs text-muted-foreground max-sm:hidden">
              {{ customer.count }} {{ customer.count === 1 ? 'invoice' : 'invoices' }}
            </span>

            <span class="w-28 text-right text-sm font-medium tabular-nums">
              {{ formatMoney((customer.cents / 100).toFixed(2)) }}
            </span>

            <IButton
              as="a"
              :href="`mailto:${customer.email}`"
              variant="outline"
              size="sm"
            >
              <IIcon :icon="Mail01Icon" data-icon="inline-start" />
              Email
            </IButton>
          </li>
        </ul>
      </ICard>
    </ITray>
  </div>
</template>
