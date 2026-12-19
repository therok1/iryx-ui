<script setup lang="ts">
import type { ClassValue } from '../class-value'
import { Tick02Icon } from '@hugeicons/core-free-icons'
import { computed } from 'vue'
import Badge from '../components/Badge.vue'
import Button from '../components/Button.vue'
import Card from '../components/Card.vue'
import Icon from '../components/Icon.vue'
import Skeleton from '../components/Skeleton.vue'
import { useIryxUiConfig } from '../config'
import { pricingCardTheme } from '../theme/pricing-card'

export interface PricingCardProps {
  name?: string
  /** Heading level for the name, so it follows the page's outline. */
  level?: 2 | 3 | 4 | 5 | 6
  /**
   * The price, already formatted — `'€19'`, `'Free'`, `'Custom'`. A string
   * rather than a number: the card never formats currency, because it does not
   * know the locale and half the plans in the world do not name a figure.
   */
  price?: string
  /** Show a placeholder where the price goes. */
  priceLoading?: boolean
  /** Accessible name for that placeholder. */
  priceLoadingLabel?: string
  /** What the price is per, e.g. `'/ month'`. */
  period?: string
  description?: string
  /** One line each. Every line gets a tick. */
  features?: string[]
  /** Label for the button. Leave out and no button renders. */
  cta?: string
  /** Show a spinner in the button and disable it. */
  ctaLoading?: boolean
  ctaDisabled?: boolean
  /**
   * The plan being pushed: a ring, a heavier shadow and a solid button. One
   * card in a row should carry it.
   */
  featured?: boolean
  /** Text of the badge shown on the featured card. */
  badge?: string
  /** Skip built-in classes; you take over styling entirely. */
  unstyled?: boolean
  class?: ClassValue
  /** Override classes per element, e.g. `{ amount: 'text-5xl' }`. */
  ui?: {
    root?: string
    header?: string
    name?: string
    price?: string
    amount?: string
    priceSkeleton?: string
    period?: string
    description?: string
    features?: string
    feature?: string
    featureIcon?: string
  }
}

const props = withDefaults(defineProps<PricingCardProps>(), {
  level: 3,
  priceLoadingLabel: 'Loading price',
  badge: 'Most popular',
  unstyled: undefined,
})

const emit = defineEmits<{ select: [] }>()

const config = useIryxUiConfig()
const isUnstyled = computed(() => props.unstyled ?? config.unstyled)

const theme = computed(() => pricingCardTheme({ featured: props.featured }))

function slotClass(slot: keyof NonNullable<PricingCardProps['ui']>, extra?: ClassValue): ClassValue {
  if (isUnstyled.value)
    return [props.ui?.[slot], extra]
  return theme.value[slot as 'root']({ class: [props.ui?.[slot], extra] })
}
</script>

<template>
  <Card :unstyled="props.unstyled" :class="slotClass('root', props.class)">
    <template v-if="props.name || $slots.name || (props.featured && props.badge)" #header>
      <div :class="slotClass('header')">
        <component :is="`h${props.level}`" :class="slotClass('name')">
          <slot name="name">
            {{ props.name }}
          </slot>
        </component>

        <slot name="badge">
          <Badge v-if="props.featured && props.badge" size="sm">
            {{ props.badge }}
          </Badge>
        </slot>
      </div>
    </template>

    <p v-if="props.price != null || props.priceLoading || $slots.price" :class="slotClass('price')">
      <slot name="price">
        <span :class="slotClass('amount')">
          <Skeleton
            v-if="props.priceLoading"
            as="span"
            :label="props.priceLoadingLabel"
            :unstyled="props.unstyled"
            :class="slotClass('priceSkeleton')"
          />
          <template v-else>{{ props.price }}</template>
        </span>
        <span v-if="props.period || $slots.period" :class="slotClass('period')">
          <slot name="period">{{ props.period }}</slot>
        </span>
      </slot>
    </p>

    <p v-if="props.description || $slots.description" :class="slotClass('description')">
      <slot name="description">
        {{ props.description }}
      </slot>
    </p>

    <ul v-if="props.features?.length" :class="slotClass('features')">
      <li v-for="line in props.features" :key="line" :class="slotClass('feature')">
        <Icon :icon="Tick02Icon" :class="slotClass('featureIcon')" />
        {{ line }}
      </li>
    </ul>

    <slot />

    <template v-if="props.cta || $slots.footer" #footer>
      <slot name="footer">
        <Button
          :variant="props.featured ? 'solid' : 'outline'"
          :loading="props.ctaLoading"
          :disabled="props.ctaDisabled"
          block
          @click="emit('select')"
        >
          {{ props.cta }}
        </Button>
      </slot>
    </template>
  </Card>
</template>
