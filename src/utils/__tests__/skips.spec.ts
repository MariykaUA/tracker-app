import { describe, expect, it } from 'vitest'
import { addLabel, skippedChip, skippedLead, skippedSteps } from '../skips'
import type { Entry } from '@/types/entry'

const day = (values: Partial<Entry> = {}): Entry => ({
  date: '2026-10-08',
  year: 2026,
  month: 10,
  ...values,
})

describe('skippedSteps', () => {
  it('lists the questions saved as null, not the ones still open', () => {
    expect(skippedSteps(day({ hours: 7, steps: null, mood: 'good', imp: null }))).toEqual([1, 5])
    expect(skippedSteps(undefined)).toEqual([])
  })
})

describe('Done copy', () => {
  it('words one skipped question like the v2 Done design', () => {
    expect(skippedLead([1])).toBe('You skipped steps. You can add them any time today.')
    expect(skippedChip(1)).toBe('Steps skipped')
    expect(addLabel(1)).toBe('Add steps')
  })

  it('names several skipped questions in one sentence', () => {
    expect(skippedLead([0, 2])).toBe('You skipped sleep and mood. You can add them any time today.')
    expect(skippedLead([2])).toBe('You skipped mood. You can add it any time today.')
    expect(addLabel(5)).toBe('Add one thing')
  })
})
