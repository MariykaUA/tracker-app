// The questions a day skipped (v2), for the Done screen and Home
import { TRACKER_ORDER } from '@/constants/trackers'
import { CHECKIN_STEPS, listOf, stepName, stepState } from './checkin'
import type { Entry, TrackerId } from '@/types/entry'

// Check-in steps (0 sleep … 5 one thing) saved as skipped, in order
export const skippedSteps = (entry: Entry | undefined): number[] =>
  Array.from({ length: CHECKIN_STEPS }, (_, step) => step).filter(
    (step) => stepState(step, entry) === 'skipped',
  )

// A tracker's place in the check-in, to sort chips of logged and skipped questions together
export const stepOf = (tracker: TrackerId): number => TRACKER_ORDER.indexOf(tracker)

// "Steps skipped", on a dashed chip
export const skippedChip = (step: number): string => `${stepName(step)} skipped`

// "Add steps"
export const addLabel = (step: number): string => `Add ${stepName(step).toLowerCase()}`

// "You skipped steps. You can add them any time today."
export function skippedLead(steps: readonly number[]): string {
  const names = steps.map((step) => stepName(step).toLowerCase())
  const them = names.length > 1 || names[0] === 'steps' ? 'them' : 'it'
  return `You skipped ${listOf(names)}. You can add ${them} any time today.`
}
