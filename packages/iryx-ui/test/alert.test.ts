import { Alert02Icon } from '@hugeicons/core-free-icons'
import { config, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { h } from 'vue'
import { Alert } from '../src'

// The default stub renders <transition> as the root, hiding the element the dismiss fade wraps.
config.global.stubs.transition = false

/** Stand-in for a component icon, e.g. from Lucide. */
const Bell = () => h('svg')

describe('alert', () => {
  it('renders title and description', () => {
    const wrapper = mount(Alert, { props: { title: 'Saved', description: 'Invoice stored.' } })
    expect(wrapper.text()).toContain('Saved')
    expect(wrapper.text()).toContain('Invoice stored.')
  })

  it('lets the default slot win over the description prop', () => {
    const wrapper = mount(Alert, {
      props: { description: 'Ignored' },
      slots: { default: 'Custom body' },
    })
    expect(wrapper.text()).toContain('Custom body')
    expect(wrapper.text()).not.toContain('Ignored')
  })

  it('shows a variant-appropriate icon by default', () => {
    expect(mount(Alert).find('svg').exists()).toBe(true)
    expect(mount(Alert, { props: { variant: 'danger' } }).find('svg').exists()).toBe(true)
  })

  it('accepts a custom icon and drops it entirely on false', () => {
    expect(mount(Alert, { props: { icon: Bell } }).find('svg').exists()).toBe(true)
    expect(mount(Alert, { props: { icon: false } }).find('svg').exists()).toBe(false)
  })

  /*
   * Hugeicons ships icons as data arrays rather than components, so both forms
   * have to render — a component icon from any set still works.
   */
  it('accepts a Hugeicons icon array as well as a component', () => {
    expect(mount(Alert, { props: { icon: Alert02Icon } }).find('svg').exists()).toBe(true)
  })

  it('announces urgent variants assertively and the rest politely', () => {
    expect(mount(Alert).attributes('role')).toBe('status')
    expect(mount(Alert, { props: { variant: 'success' } }).attributes('role')).toBe('status')
    expect(mount(Alert, { props: { variant: 'warning' } }).attributes('role')).toBe('alert')
    expect(mount(Alert, { props: { variant: 'danger' } }).attributes('role')).toBe('alert')
  })

  it('emits close only when closable', async () => {
    expect(mount(Alert).find('button').exists()).toBe(false)

    const wrapper = mount(Alert, { props: { closable: true } })
    await wrapper.get('button').trigger('click')
    expect(wrapper.emitted('close')).toHaveLength(1)
  })

  it('allows overriding the close label for non-English apps', () => {
    const wrapper = mount(Alert, { props: { closable: true, closeLabel: 'Zapri' } })
    expect(wrapper.get('button').attributes('aria-label')).toBe('Zapri')
  })

  /*
   * Status colours must come from theme tokens, which carry their own dark
   * values — a raw palette class here would ignore applyTheme() and need a
   * hand-written dark: counterpart.
   */
  it('styles every variant from theme tokens, not raw palettes', () => {
    for (const variant of ['info', 'success', 'warning', 'danger'] as const) {
      const wrapper = mount(Alert, { props: { variant } })
      const iconClasses = wrapper.get('[role] > div').attributes('class') ?? ''
      expect(iconClasses).toContain(`text-${variant}`)
      expect(iconClasses).not.toMatch(/dark:|emerald|amber|red-|blue-/)
    }
  })

  /*
   * The surface stays neutral across variants — colour belongs to the icon, so
   * a column of alerts reads as one family instead of a traffic light.
   */
  it('keeps the surface neutral whatever the variant', () => {
    for (const variant of ['info', 'success', 'warning', 'danger'] as const) {
      const classes = mount(Alert, { props: { variant } }).attributes('class') ?? ''
      expect(classes).toContain('bg-background')
      expect(classes).toContain('border-border')
      expect(classes).not.toContain(`bg-${variant}-muted`)
    }
  })

  it('merges the class prop and per-slot ui overrides', () => {
    const wrapper = mount(Alert, {
      props: { title: 'T', class: 'mb-4', ui: { title: 'text-base' } },
    })
    expect(wrapper.attributes('class')).toContain('mb-4')
    expect(wrapper.get('p').attributes('class')).toContain('text-base')
  })

  it('drops built-in classes when unstyled', () => {
    const wrapper = mount(Alert, { props: { unstyled: true, class: 'mine' } })
    expect(wrapper.attributes('class')).toBe('mine')
  })
})
