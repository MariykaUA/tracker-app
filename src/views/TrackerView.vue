<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import DayCard from '@/components/calendar/DayCard.vue'
import MonthCalendar from '@/components/calendar/MonthCalendar.vue'
import MoodNotes from '@/components/calendar/MoodNotes.vue'
import RangeTabs from '@/components/calendar/RangeTabs.vue'
import SummaryCards from '@/components/calendar/SummaryCards.vue'
import WeekBars from '@/components/calendar/WeekBars.vue'
import YearGrid from '@/components/calendar/YearGrid.vue'
import { TRACKER_ICONS } from '@/constants/icons'
import { TRACKERS } from '@/constants/trackers'
import { editDay } from '@/router/links'
import { buzz, TAP } from '@/services/haptics.service'
import { useEntriesStore } from '@/stores/entries.store'
import { isLogged } from '@/utils/checkin'
import {
  dateKeyOf,
  dateRange,
  daysBefore,
  daysInMonth,
  monthName,
  monthOf,
  parseDateKey,
  weekOf,
  yearOf,
} from '@/utils/date'
import { summarize } from '@/utils/stats'
import type { RangeView } from '@/types/calendar'
import type { DateKey, TrackerId, WeekDay } from '@/types/entry'

// One view for all five trackers: Week, Month and Year
const props = defineProps<{ trackerId: TrackerId }>()

const VIEWS: readonly RangeView[] = ['week', 'month', 'year']

const entries = useEntriesStore()
const route = useRoute()
const router = useRouter()

const isLoading = ref(true)

const tracker = computed(() => TRACKERS[props.trackerId])
// The year on screen, shared by the Month and Year tabs' ‹ › arrows
const year = computed({
  get: () => entries.selectedYear,
  set: (value: number) => {
    entries.setYear(value).catch((error: unknown) => console.error(error))
  },
})
const isThisYear = computed(() => year.value === yearOf(entries.todayKey))
const thisMonth = computed(() => monthOf(entries.todayKey))

// The chosen view, year, month and day are kept in the address
// (?view=month&year=2026&month=9&day=…), so coming back from the one-day editor
// returns to the same place, as in the prototype. A tracker opens on the month
// view (v2), on this month, or December of an earlier year.
const queryYear = Number(route.query.year)
year.value =
  Number.isInteger(queryYear) && queryYear >= entries.firstYear && queryYear < entries.todayYear
    ? queryYear
    : entries.todayYear
const lastMonth = isThisYear.value ? thisMonth.value : 12

const queryMonth = Number(route.query.month)
const view = ref<RangeView>(VIEWS.find((option) => option === route.query.view) ?? 'month')
const month = ref(
  Number.isInteger(queryMonth) && queryMonth >= 1 && queryMonth <= lastMonth
    ? queryMonth
    : lastMonth,
)

// The day picked in the month view, while it's in the month on screen
const queryDay = parseDateKey(route.query.day)
const selectedDay = ref<DateKey | null>(
  queryDay && yearOf(queryDay) === year.value && monthOf(queryDay) === month.value
    ? queryDay
    : null,
)
const selectedEntry = computed(() => {
  const entry = selectedDay.value ? entries.entries[selectedDay.value] : undefined
  return entry && isLogged(props.trackerId, entry) ? entry : undefined
})

// Back in this year from the Year tab, a later month can't stay on screen
watch(year, () => {
  if (isThisYear.value && month.value > thisMonth.value) month.value = thisMonth.value
})

// The week on screen, by its Monday. It opens on this week; earlier ones go back
// as far as their Monday is still in firstYear.
const thisMonday = computed(() => weekOf(entries.todayKey)[0]!)
const queryWeek = parseDateKey(route.query.week)
const monday = ref<DateKey>(
  queryWeek && queryWeek < thisMonday.value && yearOf(queryWeek) >= entries.firstYear
    ? weekOf(queryWeek)[0]!
    : thisMonday.value,
)
const isThisWeek = computed(() => monday.value === thisMonday.value)
const previousMonday = computed(() => daysBefore(monday.value, 7)[6]!)
const weekDays = computed<WeekDay[]>(() =>
  weekOf(monday.value).map((date) => ({
    date,
    entry: entries.entriesByYear[yearOf(date)]?.[date],
  })),
)

// The ‹ › arrows of the week chart
function moveWeek(delta: -1 | 1): void {
  buzz(TAP)
  const [year, month, day] = monday.value.split('-').map(Number)
  monday.value = delta < 0 ? previousMonday.value : dateKeyOf(year!, month!, day! + 7)
}

// A week across New Year needs both years loaded
watch(
  monday,
  () => {
    const years = new Set(weekDays.value.map((day) => yearOf(day.date)))
    Promise.all([...years].map((y) => entries.fetchYear(y))).catch((error: unknown) =>
      console.error(error),
    )
  },
  { immediate: true },
)

// Another month, year or view starts without a picked day
watch([view, year, month], () => (selectedDay.value = null))

watch([view, year, month, monday, selectedDay], () => {
  const shownYear = isThisYear.value ? {} : { year: year.value }
  const query =
    view.value === 'month'
      ? {
          view: view.value,
          ...shownYear,
          month: month.value,
          ...(selectedDay.value && { day: selectedDay.value }),
        }
      : {
          view: view.value,
          ...shownYear,
          ...(view.value === 'week' && !isThisWeek.value && { week: monday.value }),
        }
  void router.replace({ query })
})

// The days of the month on screen up to today, for its summary and notes
const monthDays = computed<WeekDay[]>(() =>
  Array.from({ length: daysInMonth(year.value, month.value) }, (_, i) =>
    dateKeyOf(year.value, month.value, i + 1),
  )
    .filter((date) => date <= entries.todayKey)
    .map((date) => ({ date, entry: entries.entries[date] })),
)

const spanDays = computed(() => (view.value === 'month' ? monthDays.value : weekDays.value))
const summary = computed(() =>
  summarize(
    props.trackerId,
    spanDays.value.map((day) => day.entry),
  ),
)

// The line over the title, as in the prototype
const caption = computed(() => {
  if (view.value === 'year') return `${year.value} so far`
  if (view.value === 'month') {
    return isThisYear.value && month.value === thisMonth.value
      ? 'This month so far'
      : 'Looking back'
  }
  const week = weekDays.value
  const label = isThisWeek.value ? 'This week' : 'Looking back'
  return `${label} · ${dateRange(week[0]?.date ?? '', week[6]?.date ?? '')}`
})

const showNotes = computed(() => props.trackerId === 'mood' && view.value !== 'year')
const weekRange = computed(() =>
  dateRange(weekDays.value[0]?.date ?? '', weekDays.value[6]?.date ?? ''),
)
const notesCaption = computed(() => {
  if (view.value === 'month') return monthName(month.value)
  return isThisWeek.value ? 'This week' : weekRange.value
})
const notesEmpty = computed(
  () =>
    `No notes ${view.value === 'month' ? `in ${monthName(month.value)}` : isThisWeek.value ? 'this week' : 'that week'}. Add one when you log your mood.`,
)

// Any day on the page (a cell, a week bar, a mood note) opens this tracker's
// question for that day in the one-day editor
function openDay(date: DateKey): void {
  buzz(TAP)
  void router.push(editDay(date, tracker.value.step))
}

// The year on screen and this week (which can reach into last year)
onMounted(async () => {
  try {
    await Promise.all([entries.fetchYear(year.value), entries.fetchWeek()])
  } catch (error) {
    console.error(error)
  } finally {
    isLoading.value = false
  }
})
</script>

<template>
  <div class="tracker motion-rise" :aria-busy="isLoading || entries.isLoading">
    <header class="tracker__header">
      <div class="tracker__titles">
        <p class="tracker__caption">{{ caption }}</p>
        <h1 tabindex="-1" class="tracker__title">{{ tracker.name }}</h1>
      </div>
      <img
        class="tracker__icon motion-bob"
        :src="TRACKER_ICONS[trackerId]"
        alt=""
        width="80"
        height="80"
      />
    </header>

    <RangeTabs v-model="view" />

    <YearGrid
      v-if="view === 'year'"
      :tracker-id="trackerId"
      v-model:year="year"
      :first-year="entries.firstYear"
      :entries="entries.entries"
      :today-key="entries.todayKey"
      @pick="openDay"
    />

    <div v-else class="tracker__range">
      <MonthCalendar
        v-if="view === 'month'"
        v-model:year="year"
        v-model:month="month"
        v-model:selected="selectedDay"
        :tracker-id="trackerId"
        :first-year="entries.firstYear"
        :entries="entries.entries"
        :today-key="entries.todayKey"
        @pick="openDay"
      />
      <DayCard
        v-if="view === 'month' && selectedDay && selectedEntry"
        :tracker-id="trackerId"
        :date="selectedDay"
        :entry="selectedEntry"
      />
      <WeekBars
        v-if="view === 'week'"
        :tracker-id="trackerId"
        :days="weekDays"
        :today-key="entries.todayKey"
        :note="summary.weekNote"
        :previous-disabled="yearOf(previousMonday) < entries.firstYear"
        :next-disabled="isThisWeek"
        @previous="moveWeek(-1)"
        @next="moveWeek(1)"
        @pick="openDay"
      />
      <SummaryCards :summary="summary" />
    </div>

    <MoodNotes
      v-if="showNotes"
      :days="spanDays"
      :caption="notesCaption"
      :empty-text="notesEmpty"
      @pick="openDay"
    />
  </div>
</template>

<style scoped lang="scss">
.tracker {
  display: flex;
  flex-direction: column;
  gap: $space-6;
}

.tracker__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: $space-4;
  padding: 0 $space-1;
}

.tracker__titles {
  display: flex;
  flex-direction: column;
  gap: $space-1;
}

.tracker__caption {
  color: $color-ink-soft;
  @include type('eyebrow');
}

.tracker__title {
  @include type('title');
}

.tracker__icon {
  flex: none;
  width: 80px;
  height: 80px;
  margin: -8px;
  object-fit: contain;
}

.tracker__range {
  display: flex;
  flex-direction: column;
  gap: $space-3;
}
</style>
