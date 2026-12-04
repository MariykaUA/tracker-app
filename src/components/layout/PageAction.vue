<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRoute, type RouteLocationRaw } from 'vue-router'
import BaseButton from '@/components/base/BaseButton.vue'
import CheckinStatus from '@/components/home/CheckinStatus.vue'
import { isTrackerId, TRACKERS } from '@/constants/trackers'
import { checkinAt, editDay } from '@/router/links'
import { buzz, TAP } from '@/services/haptics.service'
import { useEntriesStore } from '@/stores/entries.store'
import { isLogged, LAST_STEP, stepStates } from '@/utils/checkin'
import { yearOf } from '@/utils/date'

interface Action {
  label: string
  to: RouteLocationRaw
  buzz: boolean
  edit?: boolean // the light "Edit today" with a pencil, once today's check-in is done (v2)
}

const route = useRoute()
const entries = useEntriesStore()

// Where each of today's questions stands: answered, skipped or still open
const today = computed(() => stepStates(entries.todayEntry))
const isStarted = computed(() => today.value.some((state) => state !== 'open'))
const isFinished = computed(() => !today.value.includes('open'))

// The big button above the nav on the tab screens, as in the prototype:
// - Today: the check-in. "Check in" before it starts; halfway, "Continue
//   check-in" opens the first open question; once every question is answered
//   or skipped, a light "Edit today" (v2). The status line above says which.
// - a tracker page: "Log now" starts the check-in at its question; once today
//   is logged, "Edit today" opens that question in the one-day editor
// - One thing: today's one thing in the one-day editor
// Opening the editor gives the prototype's tap of vibration; the check-in doesn't.
// It's the screen's own action, so App.vue keeps it inside <main>.
const action = computed<Action | null>(() => {
  if (route.name === 'home') {
    const label = isFinished.value
      ? 'Edit today'
      : isStarted.value
        ? 'Continue check-in'
        : 'Check in'
    return { label, to: { name: 'checkin' }, buzz: false, edit: isFinished.value }
  }

  const id = route.params.id
  if (route.name === 'tracker' && isTrackerId(id)) {
    const step = TRACKERS[id].step
    return isLogged(id, entries.todayEntry)
      ? { label: 'Edit today', to: editDay(entries.todayKey, step), buzz: true }
      : { label: 'Log now', to: checkinAt(step), buzz: false }
  }

  if (route.name === 'one-thing') {
    return {
      label: entries.todayEntry?.imp ? 'Edit today' : 'Write it down',
      to: editDay(entries.todayKey, LAST_STEP),
      buzz: true,
    }
  }

  return null
})

const showStatus = computed(() => route.name === 'home' && isStarted.value)

// Today's entry decides the label
onMounted(() => {
  entries.fetchYear(yearOf(entries.todayKey)).catch((error: unknown) => console.error(error))
})
</script>

<template>
  <div v-if="action" class="page-action">
    <CheckinStatus v-if="showStatus" :states="today" />
    <BaseButton
      :to="action.to"
      :variant="action.edit ? 'light' : 'primary'"
      @click="action.buzz && buzz(TAP)"
    >
      <svg
        v-if="action.edit"
        class="page-action__pencil"
        aria-hidden="true"
        width="20"
        height="20"
        viewBox="0 0 24 24"
      >
        <path d="M4 20h4L19 9l-4-4L4 16z" />
        <path d="M14 6l4 4" />
      </svg>
      <span>{{ action.label }}</span>
      <svg v-if="!action.edit" aria-hidden="true" width="20" height="20" viewBox="0 0 24 24">
        <path d="M5 12h14M13 6l6 6l-6 6" />
      </svg>
    </BaseButton>
  </div>
</template>

<style scoped lang="scss">
.page-action {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 0 $space-4 14px;

  svg {
    fill: none;
    stroke: currentColor;
    stroke-width: 3;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
}

// Drawn a little lighter than the arrow, as in the prototype
.page-action .page-action__pencil {
  stroke-width: 2.5;
}
</style>
