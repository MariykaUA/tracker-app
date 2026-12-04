<script setup lang="ts">
import { computed } from 'vue'
import { skippedNote, type StepState } from '@/utils/checkin'

// The line over Home's check-in button (v2):
// - halfway: a dot per question and "3 of 6 answered"
// - finished: a tick and "Today is logged.", naming any skipped question
const props = defineProps<{ states: readonly StepState[] }>()

const isFinished = computed(() => !props.states.includes('open'))
const answered = computed(() => props.states.filter((state) => state === 'answered').length)
const text = computed(() => {
  if (!isFinished.value) return `${answered.value} of ${props.states.length} answered`
  const skipped = props.states.flatMap((state, index) => (state === 'skipped' ? [index] : []))
  return skipped.length ? `Today is logged. ${skippedNote(skipped)}` : 'Today is logged.'
})
</script>

<template>
  <p class="checkin-status">
    <span v-if="isFinished" class="checkin-status__tick" aria-hidden="true">
      <svg width="16" height="16" viewBox="0 0 24 24">
        <path d="M5 12.5l4.5 4.5L19 7.5" />
      </svg>
    </span>
    <span v-else class="checkin-status__dots" aria-hidden="true">
      <span
        v-for="(state, index) in states"
        :key="index"
        class="checkin-status__dot"
        :class="`checkin-status__dot--${state}`"
      ></span>
    </span>
    <span>{{ text }}</span>
  </p>
</template>

<style scoped lang="scss">
.checkin-status {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: $space-2;
  color: $color-ink-soft;
  text-align: center;
  @include type('label');
}

.checkin-status__tick {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: $radius-pill;
  background: $color-primary;
  color: $color-ink;

  svg {
    fill: none;
    stroke: currentColor;
    stroke-width: 3.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
}

.checkin-status__dots {
  display: flex;
  flex: none;
  gap: $space-1;
}

.checkin-status__dot {
  width: 18px;
  height: 8px;
  border-radius: $radius-pill;
}

.checkin-status__dot--answered {
  background: $color-primary-edge;
  box-shadow: $shadow-cell;
}

.checkin-status__dot--open {
  background: $color-track;
  box-shadow: $shadow-dot-open;
}

// Like the skipped segment in the check-in's progress bar
.checkin-status__dot--skipped {
  border: $border-skipped;
}
</style>
