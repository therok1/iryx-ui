---
eyebrow: Overlays
---

<script setup lang="ts">
import { useConfirm, useToast } from 'iryx-ui'
import { h, ref } from 'vue'

const { confirm } = useConfirm()
const toast = useToast()

const lastAnswer = ref('')

async function remove() {
  const confirmed = await confirm({
    title: 'Delete this invoice?',
    description: 'INV-1042 will be moved to the archive. This cannot be undone.',
    confirmLabel: 'Delete invoice',
    danger: true,
  })

  lastAnswer.value = confirmed ? 'confirmed' : 'cancelled'
  if (confirmed)
    toast.success('Invoice deleted')
}

const rows = [
  ['Studio, yearly', '€240.00'],
  ['Unused time on Solo', '−€60.00'],
  ['Due today', '€180.00'],
]

function PriceRows(props) {
  return h('table', { class: 'w-full text-sm' }, h('tbody', props.rows.map(([label, amount]) =>
    h('tr', { class: 'border-b border-border font-normal last:border-0 last:font-medium' }, [
      h('th', { scope: 'row', class: 'py-2 text-left [font-weight:inherit]' }, label),
      h('td', { class: 'py-2 text-right tabular-nums' }, amount),
    ]),
  )))
}
PriceRows.props = ['rows']

async function switchPlan() {
  await confirm({
    title: 'Switch to Studio?',
    description: 'You pay the difference now.',
    body: () => h(PriceRows, { rows }),
    confirmLabel: 'Pay and switch',
  })
}

async function publish() {
  if (await confirm('Publish this price list?'))
    toast.success('Price list published')
}

async function german() {
  await confirm({
    title: 'Rechnung löschen?',
    description: 'Diese Aktion kann nicht rückgängig gemacht werden.',
    confirmLabel: 'Löschen',
    cancelLabel: 'Abbrechen',
    danger: true,
  })
}
</script>

# IConfirmDialog

A promise-based confirmation for destructive actions. `confirm()` resolves `true` if the reader confirms and `false` if they cancel or dismiss.

Mount one `<IConfirmDialog />` in the app, typically just inside `<IApp>`, then call `useConfirm()` wherever you need it. This site mounts one, so the buttons below open the real thing.

<Demo stack>
<template #demo>
<IButton variant="outline" @click="remove">Delete invoice</IButton>
<p v-if="lastAnswer" class="text-sm text-muted-foreground">You {{ lastAnswer }}.</p>
</template>

```vue
<script setup lang="ts">
import { useConfirm } from 'iryx-ui'

const { confirm } = useConfirm()

async function remove(invoice) {
  const confirmed = await confirm({
    title: 'Delete this invoice?',
    description: 'INV-1042 will be moved to the archive. This cannot be undone.',
    confirmLabel: 'Delete invoice',
    danger: true,
  })

  if (confirmed)
    await api.delete(invoice.id)
}
</script>

<template>
  <IButton @click="remove(invoice)">
    Delete
  </IButton>
</template>
```
</Demo>

`danger` styles the confirming button as destructive. Use it when the action destroys something.

## The short form

A string is shorthand for `{ title }`, which is enough when the title is the whole question.

<Demo stack>
<template #demo>
<IButton variant="outline" @click="publish">Publish price list</IButton>
</template>

```vue
if (await confirm('Publish this price list?'))
  await publish()
```
</Demo>

## Structured content

`body` renders a component between the description and the buttons — a table of amounts, a list of what will be affected. Pass the component itself, or a function returning `h()` to give it props.

<Demo stack>
<template #demo>
<IButton variant="outline" @click="switchPlan">Switch to Studio</IButton>
</template>

```ts
import { h } from 'vue'
import PriceRows from './PriceRows.vue'

await confirm({
  title: 'Switch to Studio?',
  description: 'You pay the difference now.',
  body: () => h(PriceRows, { rows }),
  confirmLabel: 'Pay and switch',
})
```
</Demo>

The body is announced after the description when the dialog opens, as one run of plain text, so keep it short.

## Labels

`confirmLabel` and `cancelLabel` are set per request, falling back to the `IConfirmDialog`'s own props. Name the action on the confirming button — "Delete invoice" rather than "OK".

<Demo stack>
<template #demo>
<IButton variant="outline" @click="german">Rechnung löschen</IButton>
</template>

```vue
<!-- fallbacks for every request -->
<IConfirmDialog confirm-label="Bestätigen" cancel-label="Abbrechen" />
```

```ts
await confirm({
  title: 'Rechnung löschen?',
  confirmLabel: 'Löschen',
  cancelLabel: 'Abbrechen',
  danger: true,
})
```
</Demo>

## One at a time

A second call supersedes the first: the earlier promise resolves `false` and its dialog is replaced.

## The API

```ts
const { confirm } = useConfirm()

const confirmed: boolean = await confirm(options)
```

`options` is a string — shorthand for the title — or:

```ts
interface ConfirmOptions {
  title: string
  description?: string
  /** Content under the description: a component, or `() => h(Component, props)`. */
  body?: Component
  confirmLabel?: string
  cancelLabel?: string
  /** Style the confirming button as destructive. */
  danger?: boolean
}
```

The store behind it is a module-level singleton, so `confirm()` can be called from a plain function with no component in scope.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `confirmLabel` | `string` | `'Confirm'` | Fallback for requests that supply none |
| `cancelLabel` | `string` | `'Cancel'` | Fallback for requests that supply none |
| `size` | `'sm' \| 'md' \| 'lg' \| 'xl'` | `'sm'` | Dialog width; a question needs little room |
| `unstyled` | `boolean` | — | Drop built-in classes |
| `class` | `string` | — | Merged with the built-in classes |

Mount exactly one. For anything with fields in it, or a decision that is not a yes or a no, use [`IDialog`](/components/dialog).
