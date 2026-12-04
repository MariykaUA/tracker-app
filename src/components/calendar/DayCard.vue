<script setup lang="ts">
import { computed } from 'vue'
import BaseButton from '@/components/base/BaseButton.vue'
import { TRACKER_ORDER, TRACKERS } from '@/constants/trackers'
import { editDay } from '@/router/links'
import { buzz, TAP } from '@/services/haptics.service'
import { dayChips } from '@/utils/chips'
import { longDate } from '@/utils/date'
import type { DateKey, Entry, TrackerId } from '@/types/entry'

// The day picked in the month view (v2): its level for this tracker, a chip
// for everything else logged that day, and "Edit day" to change it.
const props = defineProps<{
  trackerId: TrackerId
  date: DateKey
  entry: Entry // logged for this tracker
}>()

const tracker = computed(() => TRACKERS[props.trackerId])
const level = computed(() => tracker.value.level(props.entry))
const title = computed(() => longDate(props.date))

// Sleep and steps keep their chip (hours, steps) since the title only gives the
// level; for mood, anxiety and crying the title already says it all
const chips = computed(() =>
  dayChips(
    props.entry,
    TRACKER_ORDER.filter((id) => id !== props.trackerId || id === 'sleep' || id === 'steps'),
  ),
)
</script>

<template>
  <section class="day-card" :aria-label="title">
    <div class="day-card__head">
      <div class="day-card__titles">
        <p class="day-card__date">{{ title }}</p>
        <h2 class="day-card__level">
          <span
            class="day-card__swatch"
            aria-hidden="true"
            :style="{ backgroundColor: tracker.colors[level - 1] }"
          ></span>
          {{ tracker.labels[level - 1] }}
        </h2>
      </div>
      <BaseButton
        variant="light"
        size="sm"
        class="day-card__edit"
        :to="editDay(date, tracker.step)"
        @click="buzz(TAP)"
      >
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24">
          <path d="M4 20h4L19 9l-4-4L4 16z" />
          <path d="M14 6l4 4" />
        </svg>
        <span>Edit day</span>
      </BaseButton>
    </div>
    <ul v-if="chips.length" class="day-card__chips">
      <li
        v-for="chip in chips"
        :key="chip.tracker"
        class="day-card__chip"
        :style="{ backgroundColor: chip.color, color: chip.ink }"
      >
        {{ chip.text }}
      </li>
    </ul>
  </section>
</template>

<style scoped lang="scss">
.day-card {
  display: flex;
  flex-direction: column;
  gap: $space-3;
  padding: $space-4;
  border: $border-card;
  border-radius: $radius-panel;
  background: $color-card-soft;
  @include glass('sm');
}

.day-card__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: $space-3;
}

.day-card__titles {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.day-card__date {
  color: $color-ink-soft;
  @include type('eyebrow');
}

.day-card__level {
  display: flex;
  align-items: center;
  gap: $space-2;
  @include type('title-xs');
  font-size: 1.375rem;
}

.day-card__swatch {
  flex: none;
  width: 16px;
  height: 16px;
  border-radius: $radius-swatch;
  box-shadow: $shadow-cell;
}

// The small light button, sized to its words
.day-card__edit {
  gap: 6px;
  width: auto;
  padding: 0 14px;
  font-size: 0.9375rem;
  line-height: 1.25rem;

  svg {
    flex: none;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
}

.day-card__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  list-style: none;
}

.day-card__chip {
  padding: $space-1 $space-3;
  border-radius: $radius-pill;
  box-shadow: $shadow-cell;
  @include type('label');
}
</style>
