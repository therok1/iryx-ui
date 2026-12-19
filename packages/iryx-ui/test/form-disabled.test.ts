import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { h, nextTick } from 'vue'
import { Button, Calendar, Checkbox, ColorPicker, Combobox, DateField, DatePicker, DateRangePicker, DropdownMenu, Editable, FileUpload, Form, Input, Menubar, NumberInput, PasswordInput, PinInput, RadioGroup, Rating, Select, SignaturePad, Slider, Switch, TagsInput, Textarea, TimeField, Toggle, ToggleGroup } from '../src'

const fields: [string, unknown, Record<string, unknown>][] = [
  ['Calendar', Calendar, {}],
  ['Checkbox', Checkbox, { label: 'One' }],
  ['Checkbox card', Checkbox, { label: 'One', variant: 'card' }],
  ['ColorPicker', ColorPicker, { alpha: true, swatches: ['#ff0000'] }],
  ['Combobox', Combobox, { items: ['One'], modelValue: 'One', clearable: true }],
  ['Combobox multiple', Combobox, { items: ['One'], modelValue: ['One'], multiple: true }],
  ['DateField', DateField, { modelValue: '2026-01-02' }],
  ['DatePicker', DatePicker, {}],
  ['DateRangePicker', DateRangePicker, {}],
  ['Editable', Editable, { modelValue: 'One', controls: true }],
  ['FileUpload', FileUpload, {}],
  ['Input', Input, { modelValue: 'One', clearable: true }],
  ['NumberInput', NumberInput, { modelValue: '1' }],
  ['PasswordInput', PasswordInput, {}],
  ['PinInput', PinInput, {}],
  ['RadioGroup', RadioGroup, { items: ['One', 'Two'] }],
  ['RadioGroup card', RadioGroup, { items: ['One', 'Two'], variant: 'card' }],
  ['Rating', Rating, { interactive: true }],
  ['Select', Select, { items: ['One'] }],
  ['Slider', Slider, { modelValue: 5 }],
  ['Switch', Switch, { label: 'One' }],
  ['TagsInput', TagsInput, { modelValue: ['One'], clearable: true }],
  ['Textarea', Textarea, {}],
  ['Textarea counted', Textarea, { showCount: true }],
  ['TimeField', TimeField, { modelValue: '10:30' }],
  ['Toggle', Toggle, {}],
  ['ToggleGroup', ToggleGroup, { items: ['One', 'Two'] }],
]

const CONTROLS = 'button, input:not([aria-hidden="true"]), textarea, [role="slider"], [role="spinbutton"], [role="option"]'

function enabledControls(root: Element): string[] {
  const controls = [...root.querySelectorAll<HTMLElement>(CONTROLS)]
  expect(controls.length).toBeGreaterThan(0)
  return controls
    .filter(el => !(el as HTMLInputElement).disabled && !el.matches('[disabled], [data-disabled], [aria-disabled="true"]'))
    .map(el => el.outerHTML)
}

function tabStops(root: Element): string[] {
  return [...root.querySelectorAll<HTMLElement>('button, input, textarea, [tabindex]')]
    .filter(el => !(el as HTMLInputElement).disabled && el.getAttribute('tabindex') !== '-1' && !el.closest('[inert]'))
    .map(el => el.outerHTML)
}

function fieldset(children: () => unknown, attrs: Record<string, unknown> = { disabled: true }) {
  return mount({ props: ['disabled'], setup: (props: { disabled?: boolean }) => () => h('fieldset', { disabled: props.disabled }, children() as never) }, { props: attrs, attachTo: document.body } as never)
}

async function settle() {
  await new Promise(resolve => setTimeout(resolve))
  await nextTick()
}

afterEach(() => {
  document.body.innerHTML = ''
})

describe('a disabled form', () => {
  for (const [name, component, props] of fields) {
    it(`disables ${name}, even one passing disabled=false, and releases it again`, async () => {
      const wrapper = mount(Form as never, {
        props: { state: {}, disabled: true },
        slots: { default: () => [h(component as never, props), h(component as never, { ...props, disabled: false })] },
        attachTo: document.body,
      } as never)
      await settle()
      expect(enabledControls(wrapper.element)).toEqual([])
      expect(tabStops(wrapper.element)).toEqual([])

      await wrapper.setProps({ disabled: false } as never)
      expect(enabledControls(wrapper.element).length).toBeGreaterThan(0)
    })
  }

  it('leaves buttons usable', () => {
    const wrapper = mount(Form as never, {
      props: { state: {}, disabled: true },
      slots: { default: () => h(Button, () => 'Close') },
    } as never)
    expect(wrapper.get('button').attributes('disabled')).toBeUndefined()
  })

  it('reaches every component that reads the form field', () => {
    const sources = import.meta.glob<string>('../src/components/*.vue', { query: '?raw', import: 'default', eager: true })
    const missed = Object.entries(sources)
      .filter(([, source]) => source.includes('useFormField()') && !source.includes('useDisabled('))
      .map(([path]) => path)
    expect(missed).toEqual([])
  })
})

it('keeps ink off an ISignaturePad in a disabled form or fieldset', async () => {
  const inForm = mount(Form as never, { props: { state: {}, disabled: true }, slots: { default: () => h(SignaturePad) } } as never)
  const inFieldset = fieldset(() => h(SignaturePad))
  await settle()
  for (const wrapper of [inForm, inFieldset]) {
    await wrapper.get('canvas').trigger('pointerdown', { pointerId: 1 })
    expect(wrapper.getComponent(SignaturePad).emitted('start')).toBeUndefined()
  }
})

it('does not put a disabled IEditable into edit mode on focus', async () => {
  const wrapper = mount(Editable, { props: { modelValue: 'One', disabled: true } })
  const preview = wrapper.get('span')
  await preview.trigger('focusin')
  expect(preview.attributes('data-placeholder-shown')).toBe('')
})

describe('a native disabled fieldset', () => {
  for (const [name, component, props] of fields) {
    it(`disables ${name} and follows the attribute`, async () => {
      const wrapper = fieldset(() => h(component as never, props))
      await settle()
      expect(enabledControls(wrapper.element)).toEqual([])

      await wrapper.setProps({ disabled: false } as never)
      await settle()
      expect(enabledControls(wrapper.element).length).toBeGreaterThan(0)
    })
  }

  it('spares a field in its first legend, as the browser does', async () => {
    const wrapper = fieldset(() => h('legend', [h(Select, { items: ['One'] })]))
    await settle()
    expect(wrapper.get('[role="combobox"]').attributes('data-disabled')).toBeUndefined()
  })

  it('keeps ISelect shut for mouse, touch and keyboard', async () => {
    const wrapper = fieldset(() => h(Select, { items: ['One'] }))
    await settle()
    const trigger = wrapper.get('[role="combobox"]').element as HTMLElement
    trigger.hasPointerCapture ??= () => false

    const init = { bubbles: true, cancelable: true, button: 0 }
    const events = [
      new PointerEvent('pointerdown', { ...init, pointerType: 'mouse' }),
      new PointerEvent('pointerdown', { ...init, pointerType: 'touch' }),
      new PointerEvent('pointerup', { ...init, pointerType: 'touch' }),
      new KeyboardEvent('keydown', { ...init, key: 'Enter' }),
      new KeyboardEvent('keydown', { ...init, key: 'ArrowDown' }),
    ]
    for (const event of events) {
      trigger.dispatchEvent(event)
      await nextTick()
      expect(trigger.getAttribute('aria-expanded'), `${event.type} ${(event as PointerEvent).pointerType ?? ''}`).toBe('false')
    }
  })

  it('keeps IMenubar shut on pointerdown', async () => {
    const wrapper = fieldset(() => h(Menubar, { menus: [{ label: 'File', items: [{ label: 'New' }] }] }))
    await settle()
    const trigger = wrapper.get('[role="menuitem"]')
    await trigger.trigger('pointerdown', { button: 0 })
    expect(trigger.attributes('aria-expanded')).toBe('false')
  })

  it('leaves IDropdownMenu to its natively disabled trigger', async () => {
    const wrapper = fieldset(() => h(DropdownMenu, { items: [{ label: 'New' }] }, { trigger: () => h(Button, () => 'Open') }))
    await settle()
    const trigger = wrapper.get('button')
    await trigger.trigger('pointerdown', { button: 0 })
    expect(trigger.attributes('aria-expanded')).toBe('false')
  })
})
