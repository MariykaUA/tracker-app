<script setup lang="ts">
import { computed } from 'vue'
import { skippedNote } from '@/utils/checkin'

// The check-in's progress bar: one segment per question, read as "Question 2 of 6".
// Skipped questions are dashed and named: "Question 4 of 6. Steps skipped." (v2)
const props = withDefaults(
  defineProps<{
    current: number // 0-based
    total: number
    skipped?: readonly number[] // 0-based
  }>(),
  { skipped: () => [] },
)

// The question on screen is never shown as skipped, even if it was before
const skippedOthers = computed(() => props.skipped.filter((index) => index !== props.current))
const label = computed(() => {
  const question = `Question ${props.current + 1} of ${props.total}`
  return skippedOthers.value.length ? `${question}. ${skippedNote(skippedOthers.value)}` : question
})
</script>

<template>
  <div class="progress-stepper" role="img" :aria-label="label">
    <div
      v-for="index in total"
      :key="index"
      class="progress-stepper__segment"
      :class="{
        'progress-stepper__segment--skipped': skippedOthers.includes(index - 1),
        'progress-stepper__segment--done': index - 1 < current,
        'progress-stepper__segment--current': index - 1 === current,
      }"
    ></div>
  </div>
</template>

<style scoped lang="scss">
.progress-stepper {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 5px;
  height: $tap-target;
  padding: 0 $space-3;
  border: $border-card;
  border-radius: $radius-pill;
  background: $color-card-soft;
  box-shadow: $shadow-pill;
  @include glass('sm');
}

.progress-stepper__segment {
  flex: 1;
  height: 10px;
  border-radius: $radius-pill;
  background: $color-track;
  box-shadow: $shadow-pressed;
  transition:
    background $duration-fade ease,
    opacity $duration-fade ease;
}

.progress-stepper__segment--done,
.progress-stepper__segment--current {
  background: $color-primary-edge;
  box-shadow: $shadow-cell;
}

.progress-stepper__segment--done {
  opacity: 0.55;
}

// After done, so it wins: an empty dashed pill (v2)
.progress-stepper__segment--skipped {
  border: $border-skipped;
  background: transparent;
  box-shadow: none;
  opacity: 1;
}
</style>
