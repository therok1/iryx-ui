import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import { PricingCard, PricingTable } from '../src/marketing'

const plans = [
  { name: 'Solo', price: '€0', period: 'forever', cta: 'Start' },
  { name: 'Studio', price: '€24', period: 'per month', cta: 'Choose', featured: true },
]

describe('pricingCard', () => {
  it('renders the name as an h3 with the price and period', () => {
    const wrapper = mount(PricingCard, { props: { name: 'Studio', price: '€24', period: 'per month' } })
    expect(wrapper.find('h3').text()).toBe('Studio')
    expect(wrapper.text()).toContain('€24')
    expect(wrapper.text()).toContain('per month')
  })

  it('renders one list item per feature', () => {
    const wrapper = mount(PricingCard, { props: { features: ['Reminders', 'CSV export'] } })
    expect(wrapper.findAll('li')).toHaveLength(2)
    expect(wrapper.findAll('li')[1]?.text()).toContain('CSV export')
  })

  it('renders the button only when a cta is given, and emits select', async () => {
    expect(mount(PricingCard).find('button').exists()).toBe(false)

    const wrapper = mount(PricingCard, { props: { cta: 'Start' } })
    await wrapper.find('button').trigger('click')
    expect(wrapper.emitted('select')).toHaveLength(1)
  })

  it('badges and rings the featured plan only', () => {
    expect(mount(PricingCard, { props: { name: 'Solo' } }).text()).not.toContain('Most popular')

    const featured = mount(PricingCard, { props: { name: 'Studio', featured: true } })
    expect(featured.text()).toContain('Most popular')
    expect(featured.html()).toContain('ring-1')
  })

  it('takes a custom badge label', () => {
    const wrapper = mount(PricingCard, { props: { featured: true, badge: 'Most chosen' } })
    expect(wrapper.text()).toContain('Most chosen')
  })

  it('lets a price of zero through', () => {
    expect(mount(PricingCard, { props: { price: '0' } }).text()).toContain('0')
  })

  it('follows name and footer slots that come and go', async () => {
    const shown = ref(false)
    const wrapper = mount(defineComponent(() => () => h(PricingCard, { price: '€24' }, {
      ...(shown.value ? { name: () => 'Studio', footer: () => 'Current plan' } : {}),
    })))
    expect(wrapper.find('h3').exists()).toBe(false)

    shown.value = true
    await nextTick()
    expect(wrapper.find('h3').text()).toBe('Studio')
    expect(wrapper.text()).toContain('Current plan')

    shown.value = false
    await nextTick()
    expect(wrapper.find('h3').exists()).toBe(false)
    expect(wrapper.text()).not.toContain('Current plan')
    expect(wrapper.find('button').exists()).toBe(false)
  })

  it('sets the heading level of the name', () => {
    const wrapper = mount(PricingCard, { props: { name: 'Studio', level: 2 } })
    expect(wrapper.get('h2').text()).toBe('Studio')
    expect(wrapper.find('h3').exists()).toBe(false)
  })

  it.each([{ ctaLoading: true }, { ctaDisabled: true }])('blocks select with %o', async (state) => {
    const wrapper = mount(PricingCard, { props: { cta: 'Choose', ...state } })
    expect(wrapper.get('button').attributes('disabled')).toBeDefined()
    expect(wrapper.find('button svg').exists()).toBe('ctaLoading' in state)
    await wrapper.get('button').trigger('click')
    expect(wrapper.emitted('select')).toBeUndefined()
  })

  it('stands a named placeholder in for a loading price', async () => {
    const wrapper = mount(PricingCard, {
      props: { price: '€24', period: 'per month', priceLoading: true, priceLoadingLabel: 'Preis wird geladen' },
    })
    expect(wrapper.text()).not.toContain('€24')
    expect(wrapper.text()).toContain('per month')
    expect(wrapper.get('[role="status"]').attributes('aria-label')).toBe('Preis wird geladen')

    await wrapper.setProps({ priceLoading: false })
    expect(wrapper.text()).toContain('€24')
    expect(wrapper.find('[role="status"]').exists()).toBe(false)
  })

  it('shows a loading price before there is a price', () => {
    const wrapper = mount(PricingCard, { props: { priceLoading: true } })
    expect(wrapper.get('[role="status"]').attributes('aria-label')).toBe('Loading price')
  })

  it('takes the period as a slot', () => {
    const wrapper = mount(PricingCard, {
      props: { price: '€24', ui: { period: 'mine' } },
      slots: { period: '<button type="button">or €240 per year</button>' },
    })
    expect(wrapper.get('.mine button').text()).toBe('or €240 per year')
    expect(wrapper.text()).toContain('€24')
  })

  it('keeps only the ui class on the price placeholder when unstyled', () => {
    const wrapper = mount(PricingCard, { props: { priceLoading: true, unstyled: true, ui: { priceSkeleton: 'mine' } } })
    expect(wrapper.get('[role="status"]').classes()).toEqual(['mine'])
  })

  // A tray strips the border and shadow off its children; an outline survives.
  it('outlines the featured card only', () => {
    expect(mount(PricingCard, { props: { featured: true } }).classes()).toContain('outline-primary')
    expect(mount(PricingCard).classes()).not.toContain('outline-primary')
  })
})

describe('pricingTable', () => {
  it('renders a card per plan', () => {
    const wrapper = mount(PricingTable, { props: { plans } })
    expect(wrapper.findAllComponents(PricingCard)).toHaveLength(2)
    expect(wrapper.text()).toContain('Solo')
    expect(wrapper.text()).toContain('Studio')
  })

  it('takes its column count from the number of plans', () => {
    expect(mount(PricingTable, { props: { plans } }).attributes('class')).toContain('sm:grid-cols-2')
    expect(mount(PricingTable, { props: { plans, columns: 3 } }).attributes('class')).toContain('lg:grid-cols-3')
  })

  it('caps the columns at four so five plans wrap', () => {
    const many = Array.from({ length: 5 }, (_, index) => ({ name: `Plan ${index}` }))
    expect(mount(PricingTable, { props: { plans: many } }).attributes('class')).toContain('lg:grid-cols-4')
  })

  it('re-emits select with the plan that was chosen', async () => {
    const wrapper = mount(PricingTable, { props: { plans } })
    await wrapper.findAll('button')[1]?.trigger('click')
    expect(wrapper.emitted('select')?.[0]).toEqual([plans[1]])
  })

  it('keeps the cards from stretching to the tallest', () => {
    expect(mount(PricingTable, { props: { plans } }).attributes('class')).toContain('items-start')
  })
})
