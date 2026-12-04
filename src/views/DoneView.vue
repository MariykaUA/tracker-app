<script setup lang="ts">
import { computed, onMounted } from 'vue'
import BaseButton from '@/components/base/BaseButton.vue'
import PebbleCelebrating from '@/components/mascot/PebbleCelebrating.vue'
import { editDay } from '@/router/links'
import { useEntriesStore } from '@/stores/entries.store'
import { dayChips } from '@/utils/chips'
import { yearOf } from '@/utils/date'
import { addLabel, skippedChip, skippedLead, skippedSteps, stepOf } from '@/utils/skips'

interface Chip {
  step: number
  text: string
  color?: string // logged: the level's colour; skipped: dashed, no fill
  ink?: string
}

const CONFETTI_PIECES = 18

const entries = useEntriesStore()

const skipped = computed(() => skippedSteps(entries.todayEntry))

// One chip per question in check-in order: logged ones in their level's
// colour, skipped ones dashed (v2)
const chips = computed<Chip[]>(() =>
  [
    ...dayChips(entries.todayEntry).map((chip) => ({ ...chip, step: stepOf(chip.tracker) })),
    ...skipped.value.map((step) => ({ step, text: skippedChip(step) })),
  ].sort((a, b) => a.step - b.step),
)

// Normally already loaded by the check-in; needed when Done is opened directly
onMounted(() => {
  entries.fetchYear(yearOf(entries.todayKey)).catch((error: unknown) => console.error(error))
})
</script>

<template>
  <div class="done">
    <div class="done__confetti" aria-hidden="true">
      <div
        v-for="piece in CONFETTI_PIECES"
        :key="piece"
        class="done__confetti-piece motion-confetti"
      ></div>
    </div>

    <div class="done__content motion-rise">
      <div class="done__mascot">
        <PebbleCelebrating />
        <div class="done__badge motion-pop" aria-hidden="true">
          <svg width="30" height="30" viewBox="0 0 24 24">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </div>
      </div>
      <div class="done__titles">
        <h1 tabindex="-1" class="done__title">You're done for today!</h1>
        <p v-if="skipped.length" class="done__lead">{{ skippedLead(skipped) }}</p>
      </div>
      <ul v-if="chips.length" class="done__chips">
        <li
          v-for="chip in chips"
          :key="chip.step"
          class="done__chip"
          :class="{ 'done__chip--skipped': !chip.color }"
          :style="chip.color ? { backgroundColor: chip.color, color: chip.ink } : undefined"
        >
          {{ chip.text }}
        </li>
      </ul>
      <!-- Each skipped question opens on its own, for today -->
      <div v-if="skipped.length" class="done__adds">
        <BaseButton
          v-for="step in skipped"
          :key="step"
          variant="light"
          size="sm"
          class="done__add"
          :to="editDay(entries.todayKey, step)"
        >
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24">
            <path d="M12 5v14M5 12h14" />
          </svg>
          <span>{{ addLabel(step) }}</span>
        </BaseButton>
      </div>
    </div>

    <BaseButton variant="light" to="/" replace class="done__home">
      <span>Back to home</span>
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24">
        <path d="M5 12h14M13 6l6 6l-6 6" />
      </svg>
    </BaseButton>
  </div>
</template>

<style scoped lang="scss">
@use 'sass:list';
@use 'sass:math';

.done {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 100%;
  padding: $space-page-top $space-4 34px;
}

.done__confetti {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}

.done__confetti-piece {
  position: absolute;
  top: 0;
  box-shadow: $shadow-cell;
}

// The prototype's 18 pieces: spread across the width, three widths, four
// heights, alternating round and square, the six colours, staggered starts
@for $i from 0 to 18 {
  .done__confetti-piece:nth-child(#{$i + 1}) {
    left: math.percentage(math.div(3 + ($i * 37) % 92, 100));
    width: 10px + ($i % 3) * 4px;
    height: 12px + ($i % 4) * 4px;
    background: list.nth($confetti-colors, $i % 6 + 1);
    animation-delay: ($i % 9) * 120ms;

    @if $i % 2 == 1 {
      border-radius: $radius-pill;
    } @else {
      border-radius: 6px;
    }
  }
}

.done__content {
  position: relative;
  display: flex;
  flex: 1 0 auto;
  flex-direction: column;
  align-items: center;
  align-self: stretch;
  justify-content: center;
  gap: $space-4;
  text-align: center;
}

.done__mascot {
  position: relative;
  width: 190px;
  height: 190px;
}

.done__badge {
  position: absolute;
  right: 2px;
  bottom: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 60px;
  height: 60px;
  border: 3px solid $color-card;
  border-radius: $radius-pill;
  background: $color-primary;
  box-shadow: $shadow-badge;

  svg {
    fill: none;
    stroke: $color-ink;
    stroke-width: 3.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
}

.done__titles {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: $space-2;
}

.done__title {
  @include type('title');
}

.done__lead {
  max-width: 300px;
  color: $color-ink-soft;
  @include type('body');
  font-weight: 700;
}

.done__chips {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: $space-2;
  max-width: 320px;
  list-style: none;
}

.done__chip {
  padding: 6px 14px;
  border: $border-card;
  border-radius: $radius-pill;
  box-shadow: $shadow-cell;
  @include type('label');
}

// A skipped question: dashed, unfilled; 1px less padding for the thicker border
.done__chip--skipped {
  padding: 5px 13px;
  border: $border-skipped;
  background: $color-card-soft;
  box-shadow: none;
  color: $color-ink;
}

.done__adds {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: $space-2;
}

// The small light button, sized to its words
.done__add {
  gap: 6px;
  width: auto;
  padding: 0 $space-4;
  font-size: 1rem;
  line-height: 1.25rem;

  svg {
    flex: none;
    fill: none;
    stroke: currentColor;
    stroke-width: 3;
    stroke-linecap: round;
  }
}

.done__home {
  position: relative;
  align-self: stretch;

  svg {
    fill: none;
    stroke: currentColor;
    stroke-width: 3;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
}
</style>
