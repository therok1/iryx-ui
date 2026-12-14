<script setup lang="ts">
import { UserAdd01Icon, UserMultiple02Icon } from '@hugeicons/core-free-icons'
import { useToast } from 'iryx-ui'
import { reactive, ref } from 'vue'
import { team } from '../data'

const { success } = useToast()

const members = reactive(team.map(member => ({ ...member })))

const roles = [
  { label: 'Admin', value: 'admin' },
  { label: 'Accountant', value: 'accountant' },
  { label: 'Viewer', value: 'viewer' },
]

const ownerRoles = [{ label: 'Owner', value: 'owner' }, ...roles]

const inviting = ref(false)
const invite = reactive({ email: '', role: 'accountant' })

function send(close: () => void) {
  if (!invite.email.includes('@'))
    return
  success(`Invite sent to ${invite.email}`)
  invite.email = ''
  close()
}
</script>

<template>
  <div class="flex flex-col gap-6">
    <IPageHeader title="Team" :description="`${members.length} people can see this workspace.`">
      <template #actions>
        <IButton size="sm" @click="inviting = true">
          <IIcon :icon="UserAdd01Icon" data-icon="inline-start" />
          Invite
        </IButton>
      </template>
    </IPageHeader>

    <ITray label="Members" :icon="UserMultiple02Icon">
      <ICard padding="none" class="flex-1 overflow-hidden">
        <ul class="divide-y divide-border">
          <li v-for="member in members" :key="member.email" class="flex flex-wrap items-center gap-x-4 gap-y-2 px-6 py-4">
            <IAvatar :name="member.name" :status="member.status" class="bg-muted" />

            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-medium">
                {{ member.name }}
              </p>
              <p class="truncate text-sm text-muted-foreground">
                {{ member.email }}
              </p>
            </div>

            <span class="text-xs text-muted-foreground max-sm:hidden">{{ member.active }}</span>

            <ISelect
              v-model="member.role"
              :items="member.role === 'owner' ? ownerRoles : roles"
              :disabled="member.role === 'owner'"
              size="sm"
              class="w-36"
              :aria-label="`Role for ${member.name}`"
            />
          </li>
        </ul>
      </ICard>
    </ITray>

    <IDialog v-model:open="inviting" variant="tray" title="Invite a teammate" :icon="UserAdd01Icon" size="sm">
      <div class="flex flex-col gap-4">
        <IFormField name="email" label="Email">
          <IInput v-model="invite.email" type="email" placeholder="name@company.example" />
        </IFormField>
        <IFormField name="role" label="Role" help="Accountants can issue and chase invoices; viewers only read.">
          <ISelect v-model="invite.role" :items="roles" />
        </IFormField>
      </div>

      <template #footer="{ close }">
        <IButton variant="outline" @click="close()">
          Cancel
        </IButton>
        <IButton :disabled="!invite.email.includes('@')" @click="send(close)">
          Send invite
        </IButton>
      </template>
    </IDialog>
  </div>
</template>
