<script setup lang="ts">
import type { CommandEntry, DropdownMenuEntry, IconLike, SidebarItems } from 'iryx-ui'
import {
  Analytics02Icon,
  CreditCardIcon,
  Download01Icon,
  File01Icon,
  Home01Icon,
  Invoice01Icon,
  Logout01Icon,
  Moon02Icon,
  Search01Icon,
  Settings01Icon,
  SidebarLeftIcon,
  Sun03Icon,
  UserGroupIcon,
  UserMultiple02Icon,
} from '@hugeicons/core-free-icons'
import { useAppearance } from 'iryx-ui'
import { computed, ref } from 'vue'
import { invoices, user } from './data'

import Customers from './pages/Customers.vue'
import Invoices from './pages/Invoices.vue'
import Overview from './pages/Overview.vue'
import Payments from './pages/Payments.vue'
import Reports from './pages/Reports.vue'
import Settings from './pages/Settings.vue'
import Team from './pages/Team.vue'

const pages = { overview: Overview, invoices: Invoices, payments: Payments, customers: Customers, reports: Reports, team: Team, settings: Settings }
type PageName = keyof typeof pages

const page = ref<PageName>('overview')

const nav: { name: PageName, label: string, icon: IconLike, badge?: string }[] = [
  { name: 'overview', label: 'Overview', icon: Home01Icon },
  { name: 'invoices', label: 'Invoices', icon: Invoice01Icon },
  { name: 'payments', label: 'Payments', icon: CreditCardIcon },
  { name: 'customers', label: 'Customers', icon: UserGroupIcon },
  { name: 'reports', label: 'Reports', icon: Analytics02Icon },
  { name: 'team', label: 'Team', icon: UserMultiple02Icon },
  { name: 'settings', label: 'Settings', icon: Settings01Icon },
]

function toLink(entry: typeof nav[number]) {
  return {
    label: entry.label,
    icon: entry.icon,
    badge: entry.badge,
    active: page.value === entry.name,
    onSelect: () => (page.value = entry.name),
  }
}

// Sidebar sub-links open Invoices pre-filtered.
const invoiceFilter = ref('all')
const overdueCount = String(invoices.filter(row => row.status === 'overdue').length)

const items = computed<SidebarItems>(() => nav.map((entry) => {
  if (entry.name !== 'invoices')
    return toLink(entry)
  const sub = (label: string, status: string, badge?: string) => ({
    label,
    badge,
    active: page.value === 'invoices' && invoiceFilter.value === status,
    onSelect: () => {
      page.value = 'invoices'
      invoiceFilter.value = status
    },
  })
  return {
    label: entry.label,
    icon: entry.icon,
    defaultOpen: true,
    items: [sub('All invoices', 'all'), sub('Overdue', 'overdue', overdueCount), sub('Drafts', 'draft')],
  }
}))

const collapsed = ref(false)

const sidebarUi = {
  footer: 'flex-col items-stretch justify-start gap-2 overflow-hidden px-2 pt-3 pb-2',
  linkBadge: 'flex size-5 items-center justify-center rounded-full bg-foreground text-[10px] font-semibold text-background',
}

const { isDark, setAppearance } = useAppearance()

const appearances = [
  { label: 'Light', value: 'light', icon: Sun03Icon },
  { label: 'Dark', value: 'dark', icon: Moon02Icon },
]

const crumbs = computed(() => {
  const current = nav.find(entry => entry.name === page.value)!
  return page.value === 'overview'
    ? [{ label: current.label }]
    : [{ label: 'Billing', onSelect: () => (page.value = 'overview') }, { label: current.label }]
})

const searchOpen = ref(false)

const commands: CommandEntry[] = [
  {
    label: 'Go to',
    items: nav.map(entry => ({ id: entry.name, label: entry.label, icon: entry.icon, onSelect: () => (page.value = entry.name) })),
  },
  {
    label: 'Invoices',
    items: invoices.slice(0, 4).map(row => ({ id: row.id, label: `${row.number} · ${row.customer.name}`, icon: Invoice01Icon, onSelect: () => (page.value = 'invoices') })),
  },
]

const account: DropdownMenuEntry[] = [
  { label: 'Account settings', icon: Settings01Icon, onSelect: () => (page.value = 'settings') },
  { label: 'Sign out', icon: Logout01Icon, danger: true, onSelect: () => {} },
]
</script>

<template>
  <IApp>
    <IAppShell
      scroll="main"
      :ui="{ navDrawerBody: 'pt-0', main: '[scrollbar-width:none] [&::-webkit-scrollbar]:hidden' }"
    >
      <template #header>
        <div class="flex h-12 items-center gap-3 px-4">
          <IButton
            variant="ghost"
            size="sm"
            square
            class="-ml-2 max-md:hidden"
            :aria-label="collapsed ? 'Expand sidebar' : 'Collapse sidebar'"
            :aria-pressed="!collapsed"
            @click="collapsed = !collapsed"
          >
            <IIcon :icon="SidebarLeftIcon" data-icon />
          </IButton>
          <IBreadcrumb :items="crumbs" class="mr-auto text-sm" />

          <button
            type="button"
            class="flex h-8 w-64 items-center gap-2 rounded-full border border-border bg-input px-3 text-xs text-muted-foreground shadow-field transition-colors outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-primary/50 max-lg:hidden"
            @click="searchOpen = true"
          >
            <IIcon :icon="Search01Icon" class="size-3.5" />
            Search…
            <IKbd keys="mod+k" size="xs" variant="plain" class="ms-auto" />
          </button>

          <IToggleGroup
            :model-value="isDark ? 'dark' : 'light'"
            :items="appearances"
            variant="plain"
            size="sm"
            icon-only
            aria-label="Appearance"
            class="max-md:hidden"
            @update:model-value="value => value && setAppearance(value as 'light' | 'dark')"
          />

          <IButton size="sm" class="max-md:hidden">
            <IIcon :icon="Download01Icon" data-icon="inline-start" />
            Export
          </IButton>

          <IDropdownMenu
            :items="account"
            align="end"
            class="min-w-56"
          >
            <template #trigger>
              <button type="button" aria-label="Account menu" class="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-primary/50">
                <IAvatar :name="user.name" size="sm" status="online" />
              </button>
            </template>

            <template #header>
              <div class="flex items-center gap-2.5">
                <IAvatar :name="user.name" size="sm" />
                <div class="min-w-0">
                  <p class="truncate text-sm font-medium">
                    {{ user.name }}
                  </p>
                  <p class="truncate text-xs text-muted-foreground">
                    {{ user.email }}
                  </p>
                </div>
              </div>
            </template>
          </IDropdownMenu>
        </div>
      </template>

      <template #sidebar="{ inDrawer }">
        <ISidebar
          v-model:collapsed="collapsed"
          :items="items"
          :class="!collapsed || inDrawer ? 'w-60' : undefined"
          :ui="{ ...sidebarUi, header: inDrawer ? '-mt-1 mb-3 h-6 px-3 py-0' : 'mt-2 h-12 justify-start px-2.5 py-0' }"
        >
          <!-- One inset for both states centres the 39px mark in the 58px rail, so it never jumps. -->
          <template #header>
            <span class="flex items-center gap-2.5 font-semibold tracking-tight whitespace-nowrap">
              <img src="/logo.svg" alt="" class="h-4 w-auto shrink-0">
              <span class="transition-opacity duration-200 ease-in-out-strong" :class="[collapsed && !inDrawer && 'opacity-0']">
                Iryx UI
              </span>
            </span>
          </template>

          <template #footer>
            <!-- Fixed width so the text never rewraps while the rail widens; it fades in once the width has settled. -->
            <div
              class="w-56 rounded-3xl border border-border bg-background p-4 text-xs shadow-xs transition-[opacity,visibility] duration-200 ease-out-strong"
              :class="collapsed && !inDrawer ? 'invisible opacity-0 duration-100' : 'delay-150'"
            >
              <p class="flex items-center gap-2.5 text-sm font-medium">
                <span class="flex size-7 items-center justify-center rounded-lg bg-muted">
                  <IIcon :icon="File01Icon" class="size-4 text-muted-foreground" />
                </span>
                August statement
              </p>
              <p class="mt-2.5 mb-4 leading-relaxed text-muted-foreground">
                Every invoice and payment from last month, ready to download.
              </p>
              <IButton variant="outline" size="sm" block>
                <IIcon :icon="Download01Icon" data-icon="inline-start" />
                Download PDF
              </IButton>
            </div>
          </template>
        </ISidebar>
      </template>

      <IContainer class="py-6">
        <component
          :is="pages[page]"
          :key="page === 'invoices' ? `invoices-${invoiceFilter}` : page"
          v-bind="page === 'invoices' ? { status: invoiceFilter } : {}"
        />
      </IContainer>
    </IAppShell>

    <ICommandPalette
      v-model:open="searchOpen"
      :items="commands"
      spotlight
      :ui="{ viewport: 'max-h-[60vh]' }"
      placeholder="Search…"
      empty-text="No results"
      label="Search"
    >
      <template #trailing="{ close }">
        <button
          type="button"
          aria-label="Close"
          class="inline-flex shrink-0 items-center rounded-md text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary/50"
          @click="close"
        >
          <IKbd keys="escape" variant="plain" />
        </button>
      </template>
    </ICommandPalette>

    <IToaster />
    <IConfirmDialog />
  </IApp>
</template>
