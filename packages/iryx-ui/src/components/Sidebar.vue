<script setup lang="ts">
import type { ClassValue } from '../class-value'
import type { DropdownMenuItemOption } from '../composables/dropdown-menu'
import type { SidebarItems, SidebarLink } from '../composables/sidebar'
import type { DropdownMenuProps } from './DropdownMenu.vue'
import { ArrowRight01Icon } from '@hugeicons/core-free-icons'
import { CollapsibleContent, CollapsibleRoot, CollapsibleTrigger, Primitive } from 'reka-ui'
import { computed, inject, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { isSidebarGroup, sidebarCloseKey, sidebarPlacementKey, toSidebarSections } from '../composables/sidebar'
import { useIryxUiConfig } from '../config'
import { sidebarTheme } from '../theme/sidebar'
import DropdownMenu from './DropdownMenu.vue'
import Icon from './Icon.vue'
import Tooltip from './Tooltip.vue'

export interface SidebarProps {
  /** Links, optionally grouped into labelled sections. */
  items?: SidebarItems
  /** Which edge it sits on: where the border goes and which way tooltips and group menus open. */
  side?: 'left' | 'right'
  /**
   * Accessible name for the navigation landmark — override for non-English
   * apps.
   */
  label?: string
  /** Skip built-in classes; you take over styling entirely. */
  unstyled?: boolean
  class?: ClassValue
  /** Override classes per element, e.g. `{ nav: 'px-4' }`. */
  ui?: {
    root?: string
    header?: string
    nav?: string
    footer?: string
    section?: string
    sectionLabel?: string
    link?: string
    linkLabel?: string
    linkInitial?: string
    linkBadge?: string
    groupIcon?: string
    groupContent?: string
    groupInner?: string
    /** Passed to the menu a collapsed group opens. */
    menu?: DropdownMenuProps['ui']
  }
}

const props = withDefaults(defineProps<SidebarProps>(), {
  side: 'left',
  label: 'Sidebar',
  unstyled: undefined,
})

/** Icons-only mode. Bind it to persist the choice, or leave it internal. */
const collapsedModel = defineModel<boolean>('collapsed', { default: false })

const placement = inject(sidebarPlacementKey, undefined)
const closeDrawer = inject(sidebarCloseKey, undefined)
const collapsed = computed(() => collapsedModel.value && placement !== 'drawer')

const config = useIryxUiConfig()
const isUnstyled = computed(() => props.unstyled ?? config.unstyled)

const sections = computed(() => toSidebarSections(props.items))
// ponytail: mt-auto inside the scrolling nav; pinned sections scroll with the list once it overflows. Split into its own region if that matters.
const firstPinned = computed(() => sections.value.findIndex(section => section.pinned))

const theme = computed(() => sidebarTheme({ side: props.side, collapsed: collapsed.value, inShell: placement !== undefined }))

type Slot = Exclude<keyof NonNullable<SidebarProps['ui']>, 'menu'>

function slotClass(slot: Slot) {
  const override = props.ui?.[slot]
  return isUnstyled.value ? override : theme.value[slot]({ class: override })
}

const outward = computed(() => (props.side === 'right' ? 'left' : 'right'))

// Held here, not in CollapsibleRoot, so open state survives collapsing (which unmounts the root).
const openGroups = ref<Record<string, boolean>>({})
const groupKey = (sectionIndex: number, link: SidebarLink) => `${sectionIndex}:${link.label}`

// Open groups fold shut alongside the width change before turning into menus, and unfold after, so rows never jump.
const groupsAsMenus = ref(collapsed.value)
const foldGroups = ref(false)
let swap: ReturnType<typeof setTimeout> | undefined
watch(collapsed, (now) => {
  clearTimeout(swap)
  if (now) {
    foldGroups.value = true
    swap = setTimeout(() => {
      groupsAsMenus.value = true
      foldGroups.value = false
    }, 200)
    return
  }
  groupsAsMenus.value = false
  foldGroups.value = true
  nextTick(() => requestAnimationFrame(() => (foldGroups.value = false)))
})
onBeforeUnmount(() => clearTimeout(swap))

// Closing a menu hands focus back to its trigger, which would pop the tooltip up over the page just picked.
const quietTip = ref<string>()

/** Anchors get a real href; everything else stays a button so it is focusable. */
const tagOf = (link: SidebarLink) => (link.href ? 'a' : 'button')

const initialOf = (link: SidebarLink) => [...link.label][0]

const tipOf = (link: SidebarLink) => (link.badge === undefined ? link.label : `${link.label} (${link.badge})`)

function menuItemsOf(link: SidebarLink): DropdownMenuItemOption[] {
  return (link.items ?? []).map(child => ({
    label: child.label,
    icon: child.icon,
    disabled: child.disabled,
    href: child.href,
    onSelect: child.onSelect,
  }))
}

function onSelect(link: SidebarLink, event: Event) {
  if (link.disabled) {
    event.preventDefault()
    return
  }
  link.onSelect?.()
  closeDrawer?.()
}

/**
 * Collapsed hides the label from sight, so the accessible name has to come
 * from somewhere else. Set unconditionally rather than only when collapsed:
 * a name that appears and disappears with a layout state is worse than one
 * that is simply always correct.
 */
const nameOf = (link: SidebarLink) => link.label
</script>

<template>
  <Primitive
    as="nav"
    :aria-label="props.label"
    :data-collapsed="collapsed ? '' : undefined"
    :class="isUnstyled ? [props.ui?.root, props.class] : theme.root({ class: [props.ui?.root, props.class] })"
  >
    <div v-if="$slots.header" :class="slotClass('header')">
      <slot name="header" :collapsed="collapsed" />
    </div>

    <div :class="slotClass('nav')">
      <slot :collapsed="collapsed">
        <div
          v-for="(section, index) in sections"
          :key="section.section || index"
          :data-pinned="section.pinned ? '' : undefined"
          :class="[slotClass('section'), index === firstPinned && 'mt-auto']"
        >
          <p v-if="section.section" :class="slotClass('sectionLabel')">
            {{ section.section }}
          </p>

          <template v-for="link in section.items" :key="link.label">
            <Tooltip
              v-if="isSidebarGroup(link) && groupsAsMenus"
              :text="tipOf(link)"
              :side="outward"
              :disabled="quietTip === groupKey(index, link)"
              :unstyled="isUnstyled"
            >
              <template #trigger>
                <DropdownMenu
                  :items="menuItemsOf(link)"
                  :side="outward"
                  :unstyled="isUnstyled"
                  :ui="props.ui?.menu"
                  @update:open="quietTip = groupKey(index, link)"
                >
                  <template #trigger>
                    <button
                      type="button"
                      :aria-label="nameOf(link)"
                      :disabled="link.disabled"
                      :data-active="link.active ? '' : undefined"
                      :data-disabled="link.disabled ? '' : undefined"
                      :class="slotClass('link')"
                      @pointerenter="quietTip = undefined"
                      @pointerleave="quietTip = undefined"
                      @blur="quietTip = undefined"
                    >
                      <slot name="link" :link="link" :collapsed="collapsed">
                        <Icon v-if="link.icon" :icon="link.icon" />
                        <span v-else aria-hidden="true" :class="slotClass('linkInitial')">{{ initialOf(link) }}</span>
                        <span :class="slotClass('linkLabel')">{{ link.label }}</span>
                      </slot>
                    </button>
                  </template>
                  <template #header>
                    {{ link.label }}
                  </template>
                </DropdownMenu>
              </template>
            </Tooltip>

            <!-- A group: the trigger is the link row, children live under it. -->
            <CollapsibleRoot
              v-else-if="isSidebarGroup(link)"
              :open="!foldGroups && (openGroups[groupKey(index, link)] ?? link.defaultOpen ?? false)"
              :disabled="link.disabled"
              @update:open="(open: boolean) => !foldGroups && (openGroups[groupKey(index, link)] = open)"
            >
              <CollapsibleTrigger
                :aria-label="nameOf(link)"
                :data-active="link.active ? '' : undefined"
                :data-disabled="link.disabled ? '' : undefined"
                :class="slotClass('link')"
              >
                <Icon v-if="link.icon" :icon="link.icon" />
                <span :class="slotClass('linkLabel')">{{ link.label }}</span>
                <Icon :icon="ArrowRight01Icon" :class="slotClass('groupIcon')" />
              </CollapsibleTrigger>

              <CollapsibleContent :class="slotClass('groupContent')">
                <div :class="slotClass('groupInner')">
                  <component
                    :is="tagOf(child)"
                    v-for="child in link.items"
                    :key="child.label"
                    :href="child.href"
                    :type="child.href ? undefined : 'button'"
                    :aria-label="nameOf(child)"
                    :aria-current="child.active ? 'page' : undefined"
                    :aria-disabled="child.disabled || undefined"
                    :data-active="child.active ? '' : undefined"
                    :data-disabled="child.disabled ? '' : undefined"
                    :class="slotClass('link')"
                    @click="(event: Event) => onSelect(child, event)"
                  >
                    <Icon v-if="child.icon" :icon="child.icon" />
                    <span :class="slotClass('linkLabel')">{{ child.label }}</span>
                    <span v-if="child.badge !== undefined" :class="slotClass('linkBadge')">
                      {{ child.badge }}
                    </span>
                  </component>
                </div>
              </CollapsibleContent>
            </CollapsibleRoot>

            <Tooltip
              v-else
              :text="tipOf(link)"
              :side="outward"
              :disabled="!collapsed"
              :unstyled="isUnstyled"
            >
              <template #trigger>
                <component
                  :is="tagOf(link)"
                  :href="link.href"
                  :type="link.href ? undefined : 'button'"
                  :aria-label="nameOf(link)"
                  :aria-current="link.active ? 'page' : undefined"
                  :aria-disabled="link.disabled || undefined"
                  :data-active="link.active ? '' : undefined"
                  :data-disabled="link.disabled ? '' : undefined"
                  :class="slotClass('link')"
                  @click="(event: Event) => onSelect(link, event)"
                >
                  <slot name="link" :link="link" :collapsed="collapsed">
                    <Icon v-if="link.icon" :icon="link.icon" />
                    <span v-else-if="collapsed" aria-hidden="true" :class="slotClass('linkInitial')">{{ initialOf(link) }}</span>
                    <span :class="slotClass('linkLabel')">{{ link.label }}</span>
                    <span v-if="link.badge !== undefined" :class="slotClass('linkBadge')">
                      {{ link.badge }}
                    </span>
                  </slot>
                </component>
              </template>
            </Tooltip>
          </template>
        </div>
      </slot>
    </div>

    <div v-if="$slots.footer" :class="slotClass('footer')">
      <slot name="footer" :collapsed="collapsed" />
    </div>
  </Primitive>
</template>
