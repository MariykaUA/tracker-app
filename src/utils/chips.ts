// A day summed up as one chip per tracker logged, in its level's colour
// (the Done screen and the day card under the month view)
import { TRACKER_ORDER, TRACKERS } from '@/constants/trackers'
import { isLogged } from './checkin'
import { formatHours } from './format'
import type { Entry, TrackerId } from '@/types/entry'

export interface DayChip {
  tracker: TrackerId
  text: string
  color: string
  ink: string
}

// How each tracker is summed up in its chip, as in the prototype
const CHIP_TEXT: Record<TrackerId, (entry: Entry) => string> = {
  sleep: (entry) => `${formatHours(entry.hours ?? 0)} h slept`,
  steps: (entry) => TRACKERS.steps.say(entry),
  mood: (entry) => `Mood: ${TRACKERS.mood.say(entry)}`,
  anxiety: (entry) => `Anxiety: ${TRACKERS.anxiety.say(entry)}`,
  crying: (entry) => TRACKERS.crying.say(entry),
}

export function dayChips(
  entry: Entry | undefined,
  trackers: readonly TrackerId[] = TRACKER_ORDER,
): DayChip[] {
  if (!entry) return []

  return trackers
    .filter((tracker) => isLogged(tracker, entry))
    .map((tracker) => {
      const def = TRACKERS[tracker]
      const level = def.level(entry)
      return {
        tracker,
        text: CHIP_TEXT[tracker](entry),
        color: def.colors[level - 1] ?? '',
        ink: def.ink[level - 1] ?? '',
      }
    })
}
