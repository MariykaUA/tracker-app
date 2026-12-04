import type { Timestamp } from 'firebase/firestore'

export type DateKey = string // "YYYY-MM-DD"

// As stored: 1–5 from before v2 (Drained → Fully rested), 2–4 since (Tired, Okay, Rested)
export type Rested = 1 | 2 | 3 | 4 | 5
export type RestLevel = 1 | 2 | 3 // Tired, Okay, Rested
export type Mood = 'bad' | 'low' | 'okay' | 'good' | 'great'
export type Anxiety = 'calm' | 'mild' | 'high'
export type Crying = 'none' | 'some' | 'lots'
export type TrackerId = 'sleep' | 'steps' | 'mood' | 'anxiety' | 'crying'

// What the check-in collects; every field is optional because any step can be skipped
export interface DayValues {
  hours: number
  rested: Rested
  steps: number
  mood: Mood
  note: string
  anx: Anxiety
  cry: Crying
  imp: string
}

// What a day holds for each value: missing until its question is answered,
// null when it was skipped (v2), so a half-finished check-in knows where it stopped
export type DayAnswers = { [K in keyof DayValues]?: DayValues[K] | null }

export interface Entry extends DayAnswers {
  date: DateKey
  year: number
  month: number
  updatedAt?: Timestamp
}

export type EntriesByDate = Record<DateKey, Entry>

// One day of a week view; entry is missing when nothing was logged
export interface WeekDay {
  date: DateKey
  entry: Entry | undefined
}
