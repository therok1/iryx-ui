---
eyebrow: Overlays
---

<script setup lang="ts">
import { Wallet01Icon } from '@hugeicons/core-free-icons'
import { ref } from 'vue'

const open = ref(false)
const blocking = ref(false)
const tray = ref(false)
</script>

# IDialog

A modal, with header, body and footer slots. It portals to the body, traps focus, and closes on Escape or an overlay click unless you say otherwise.

<Demo>
<template #demo>
<IButton variant="outline" @click="open = true">Open dialog</IButton>
<IDialog v-model:open="open" title="Edit invoice" description="Escape, the overlay and the corner button all close this.">
<p class="text-sm text-muted-foreground">Body content goes in the default slot.</p>
<template #footer="{ close }">
<IButton variant="outline" @click="close()">Cancel</IButton>
<IButton @click="close()">Save</IButton>
</template>
</IDialog>
</template>

```vue
<script setup lang="ts">
const open = ref(false)
</script>

<template>
  <IButton variant="outline" @click="open = true">
    Open dialog
  </IButton>

  <IDialog
    v-model:open="open"
    title="Edit invoice"
    description="Escape, the overlay and the corner button all close this."
  >
    <p>Body content goes in the default slot.</p>

    <template #footer="{ close }">
      <IButton variant="outline" @click="close()">
        Cancel
      </IButton>
      <IButton @click="close()">
        Save
      </IButton>
    </template>
  </IDialog>
</template>
```
</Demo>

The `footer` slot receives `close`, so the common case needs no state handling of its own.

## Forcing a choice

`:dismissible="false"` refuses Escape and the overlay. Pair it with `:show-close="false"` when one of the buttons has to be chosen.

<Demo>
<template #demo>
<IButton variant="outline" @click="blocking = true">Open blocking dialog</IButton>
<IDialog v-model:open="blocking" title="Make a choice" description="Escape and the overlay won't close this one." :dismissible="false" :show-close="false" size="sm">
<template #footer="{ close }">
<IButton variant="outline" @click="close()">Got it</IButton>
</template>
</IDialog>
</template>

```vue
<IDialog
  v-model:open="open"
  title="Make a choice"
  description="Escape and the overlay won't close this one."
  :dismissible="false"
  :show-close="false"
  size="sm"
>
  <template #footer="{ close }">
    <IButton variant="outline" @click="close()">
      Got it
    </IButton>
  </template>
</IDialog>
```
</Demo>

## Tray

`variant="tray"` sets the content on a panel inside a recessed tray, the same build as [`ITray`](/components/tray). The title sits on the tray, after `icon` if you pass one; the body and footer share the panel.

<Demo>
<template #demo>
<IButton variant="outline" @click="tray = true">Open tray dialog</IButton>
<IDialog v-model:open="tray" variant="tray" title="Withdraw balance" :icon="Wallet01Icon">
<div class="flex flex-col gap-1">
<span class="text-sm text-muted-foreground">Available</span>
<span class="text-3xl font-semibold tabular-nums">€1,240.00</span>
</div>
<template #footer="{ close }">
<IButton variant="outline" @click="close()">Cancel</IButton>
<IButton @click="close()">Withdraw</IButton>
</template>
</IDialog>
</template>

```vue
<IDialog v-model:open="open" variant="tray" title="Withdraw balance" :icon="Wallet01Icon">
  …

  <template #footer="{ close }">
    <IButton variant="outline" @click="close()">
      Cancel
    </IButton>
    <IButton @click="close()">
      Withdraw
    </IButton>
  </template>
</IDialog>
```
</Demo>

## Sizes

`sm`, `md` (default), `lg` and `xl` cap the width from the `sm` breakpoint up. Below it the dialog is full-width minus a margin.

## Scrolling

The body scrolls on its own, so the header and footer stay put on a short screen.

## Confirmations

For a yes/no question, use [`useConfirm()`](/composables/use-confirm). Mount `<IConfirmDialog />` once, then call it from anywhere, including plain functions outside a component:

```ts
const { confirm } = useConfirm()

if (await confirm({ title: 'Delete this draft?', danger: true }))
  await remove()
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `open` | `boolean` | `false` | `v-model:open` |
| `title` | `string` | — | Heading, and the accessible name |
| `icon` | `IconLike` | — | Shown before the title |
| `description` | `string` | — | Sits under the title, wired via `aria-describedby` |
| `size` | `'sm' \| 'md' \| 'lg' \| 'xl'` | `'md'` | Maximum width from `sm` up |
| `variant` | `'default' \| 'tray'` | `'default'` | `tray` sets body and footer on an inner panel |
| `dismissible` | `boolean` | `true` | Escape and overlay click close it |
| `showClose` | `boolean` | `true` | Render the corner dismiss button |
| `closeLabel` | `string` | `'Close'` | Accessible name for that button |
| `unstyled` | `boolean` | — | Drop built-in classes |
| `class` | `string` | — | Merged onto the content panel |
| `ui` | `object` | — | `overlay`, `content`, `header`, `title`, `icon`, `description`, `panel` (wraps body and footer), `body`, `footer`, `close` |

Slots: `trigger`, `header`, `title`, `description`, default (body), and `footer` (receives `close`).

The corner button closes the dialog even when `dismissible` is `false`; hide it with `:show-close="false"`.
