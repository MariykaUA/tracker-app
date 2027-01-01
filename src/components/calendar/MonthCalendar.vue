<script setup lang="ts">
import { computed } from 'vue'
import GlassCard from '@/components/base/GlassCard.vue'
import PeriodSwitcher from './PeriodSwitcher.vue'
import TrackerLegend from './TrackerLegend.vue'
import { TRACKERS } from '@/constants/trackers'
import { buzz, TAP } from '@/services/haptics.service'
import { dayCell, monthGrid, type DayCell } from '@/utils/calendar'
import { dayOf, longDate, monthName, monthOf, yearOf } from '@/utils/date'
import type { DateKey, EntriesByDate, TrackerId } from '@/types/entry'

// One month of one tracker, Monday first. Earlier months can be browsed, back
// through January into December of the year before (down to firstYear);
// months still to come can't, as in the prototype. Tapping a logged day
// selects it (v2: the view shows its day card); tapping an empty day opens it
// in the one-day editor, as its label says.
const props = defineProps<{
  trackerId: TrackerId
  entries: EntriesByDate
  todayKey: DateKey
  firstYear: number
}>()

const emit = defineEmits<{ pick: [date: DateKey] }>()

const year = defineModel<number>('year', { required: true })
const month = defineModel<number>('month', { required: true })
const selected = defineModel<DateKey | null>('selected', { default: null })

const WEEKDAY_LETTERS = 'MTWTFSS'.split('')

const name = computed(() => TRACKERS[props.trackerId].name)
const title = computed(() => `${monthName(month.value)} ${year.value}`)

// Months counted from year 0, so stepping over New Year is one step
const shown = computed(() => year.value * 12 + month.value - 1)
const first = computed(() => props.firstYear * 12)
const last = computed(() => yearOf(props.todayKey) * 12 + monthOf(props.todayKey) - 1)

const cells = computed<(DayCell | null)[]>(() =>
  monthGrid(year.value, month.value).map((date) =>
    date ? dayCell(props.trackerId, date, props.entries[date], props.todayKey, longDate) : null,
  ),
)

// The ‹ › arrows, with the prototype's tap of vibration
function moveMonth(delta: number): void {
  buzz(TAP)
  const target = Math.min(last.value, Math.max(first.value, shown.value + delta))
  year.value = Math.floor(target / 12)
  month.value = (target % 12) + 1
}

function tap(cell: DayCell): void {
  if (cell.state !== 'logged') return emit('pick', cell.date)
  buzz(TAP)
  selected.value = selected.value === cell.date ? null : cell.date
}
</script>

<template>
  <GlassCard :aria-label="`${name} in ${title}`">
    <PeriodSwitcher
      :title="title"
      previous-label="Previous month"
      next-label="Next month"
      :previous-disabled="shown <= first"
      :next-disabled="shown >= last"
      @previous="moveMonth(-1)"
      @next="moveMonth(1)"
    />

    <TrackerLegend :tracker-id="trackerId" />

    <div class="month-calendar__grid">
      <div class="month-calendar__weekdays" aria-hidden="true">
        <span v-for="(letter, index) in WEEKDAY_LETTERS" :key="index">{{ letter }}</span>
      </div>
      <div class="month-calendar__days">
        <template v-for="(cell, index) in cells" :key="cell?.date ?? `blank-${index}`">
          <button
            v-if="cell"
            type="button"
            class="month-calendar__day"
            :class="[
              `month-calendar__day--${cell.state}`,
              { 'is-today': cell.isToday, 'is-selected': selected === cell.date },
            ]"
            :style="cell.color ? { backgroundColor: cell.color, color: cell.ink } : undefined"
            :disabled="cell.state === 'future'"
            :aria-label="cell.label"
            :aria-current="cell.isToday ? 'date' : undefined"
            :aria-pressed="cell.state === 'logged' ? selected === cell.date : undefined"
            @click="tap(cell)"
          >
            {{ dayOf(cell.date) }}
          </button>
          <span v-else class="month-calendar__blank" aria-hidden="true"></span>
        </template>
      </div>
    </div>
  </GlassCard>
</template>

<style scoped lang="scss">
$cell: $tap-target;

.month-calendar__grid {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.month-calendar__weekdays,
.month-calendar__days {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: $space-1;
}

.month-calendar__weekdays {
  color: $color-ink-soft;
  text-align: center;
  @include type('caption');
}

.month-calendar__blank {
  height: $cell;
}

.month-calendar__day {
  display: flex;
  align-items: center;
  justify-content: center;
  height: $cell;
  border: 2px solid $color-edge;
  border-radius: $radius-chip;
  color: $color-ink;
  @include type('label');
  @include cell-press;
}

.month-calendar__day--logged {
  border-color: transparent;
  box-shadow: $shadow-cell;

  &.is-today {
    box-shadow:
      $shadow-today,
      $shadow-cell;
  }
}

.month-calendar__day--empty.is-today {
  box-shadow: $shadow-today;
}

// The picked day: a pink ring outside the cell (v2)
.month-calendar__day.is-selected {
  outline: 3px solid $color-accent;
  outline-offset: 2px;
}

// Days still to come: dashed and muted
.month-calendar__day--future {
  border-style: dashed;
  color: $color-ink-muted;
}
</style>
