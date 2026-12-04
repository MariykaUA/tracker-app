// The check-in's rules, from the prototype's draftFrom, commit and nextOff,
// plus skipping and resuming (v2)
import { SLEEP_GOAL } from '@/constants/goals'
import { TRACKER_ORDER, TRACKERS } from '@/constants/trackers'
import type { CheckinDraft } from '@/types/checkin'
import type { DayAnswers, DayValues, Entry, TrackerId } from '@/types/entry'

// Sleep, steps, mood, anxiety, crying, then the one thing worth celebrating
export const CHECKIN_STEPS = 6
export const LAST_STEP = CHECKIN_STEPS - 1
export const MAX_ONE_THING = 140 // characters

// Under the cheer line of the anxiety and crying questions, when they can be skipped (v2)
export const SKIP_HINT = 'Not today? Skip it and add it later.'

export const isLogged = (tracker: TrackerId, entry: Entry | undefined): boolean =>
  !!entry && TRACKERS[tracker].isLogged(entry)

// All five trackers logged (the one thing is optional)
export const isComplete = (entry: Entry | undefined): boolean =>
  TRACKER_ORDER.every((tracker) => isLogged(tracker, entry))

// Whether a day already has an answer for one question (the one-day editor says
// "Editing a saved day" then, and "Nothing here yet" otherwise)
export const hasAnswer = (step: number, entry: Entry | undefined): boolean => {
  const tracker = TRACKER_ORDER[step]
  return tracker ? isLogged(tracker, entry) : !!entry?.imp
}

// The value that tells whether each question was reached, in check-in order
const STEP_FIELDS: readonly (keyof DayValues)[] = ['hours', 'steps', 'mood', 'anx', 'cry', 'imp']

// Where a question stands for a day (v2): answered, skipped (saved as null) or
// still open (nothing saved yet). An empty one thing counts as answered.
export type StepState = 'answered' | 'skipped' | 'open'

export const stepState = (step: number, entry: Entry | undefined): StepState => {
  const field = STEP_FIELDS[step]
  const value = field ? entry?.[field] : undefined
  return value === undefined ? 'open' : value === null ? 'skipped' : 'answered'
}

export const stepStates = (entry: Entry | undefined): StepState[] =>
  Array.from({ length: CHECKIN_STEPS }, (_, step) => stepState(step, entry))

// The check-in opens on the first question not answered or skipped yet, so a
// half-finished one carries on where it stopped (on any device), or at the start
export const firstOpen = (entry: Entry | undefined): number => {
  const index = stepStates(entry).indexOf('open')
  return index < 0 ? 0 : index
}

// What Skip saves: the question's values as null
export const skipValues = (step: number): DayAnswers => {
  if (step === 0) return { hours: null, rested: null }
  const field = STEP_FIELDS[step]
  return field ? { [field]: null } : {}
}

// "Sleep", "Steps", … "One thing"
export const stepName = (step: number): string => {
  const tracker = TRACKER_ORDER[step]
  return tracker ? TRACKERS[tracker].name : 'One thing'
}

// ["sleep", "steps", "mood"] → "sleep, steps and mood"
export const listOf = (words: readonly string[]): string =>
  words.length < 2
    ? (words[0] ?? '')
    : `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`

// The skipped questions as one sentence start: "Sleep and steps skipped."
export const skippedNote = (steps: readonly number[]): string => {
  const list = listOf(steps.map((step) => stepName(step).toLowerCase()))
  return steps.length ? `${list.charAt(0).toUpperCase()}${list.slice(1)} skipped.` : ''
}

// The form starts from what's saved; sleep starts at the goal, rested at "Okay"
export const draftFrom = (entry: Entry | undefined): CheckinDraft => ({
  hours: Math.min(entry?.hours ?? SLEEP_GOAL, 12),
  rested: entry?.rested ?? 3,
  steps: entry?.steps != null ? String(entry.steps) : '',
  mood: entry?.mood ?? null,
  anx: entry?.anx ?? null,
  cry: entry?.cry ?? null,
  imp: entry?.imp ?? '',
})

// Steps need a number, the choices need a pick; sleep and the one thing are always fine
export const canContinue = (step: number, draft: CheckinDraft): boolean => {
  if (step === 1) return draft.steps !== ''
  if (step === 2) return draft.mood !== null
  if (step === 3) return draft.anx !== null
  if (step === 4) return draft.cry !== null
  return true
}

// The values one step saves when moving on, so leaving halfway keeps what was answered
export const stepValues = (step: number, draft: CheckinDraft): DayAnswers => {
  if (step === 0) return { hours: draft.hours, rested: draft.rested }
  if (step === 1) return { steps: Number.parseInt(draft.steps || '0', 10) || 0 }
  if (step === 2) return draft.mood ? { mood: draft.mood } : {}
  if (step === 3) return draft.anx ? { anx: draft.anx } : {}
  if (step === 4) return draft.cry ? { cry: draft.cry } : {}
  return { imp: draft.imp.trim() }
}
