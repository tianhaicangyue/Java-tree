import { describe, expect, it } from 'vitest'
import { formatLocalDate, recentLocalDates } from './checkin'

describe('check-in dates', () => {
  it('formats a local calendar date', () => {
    expect(formatLocalDate(new Date(2026, 11, 2))).toBe('2026-12-02')
  })

  it('builds the most recent seven dates in ascending order', () => {
    expect(recentLocalDates(7, new Date(2026, 11, 2))).toEqual([
      '2026-11-26',
      '2026-11-27',
      '2026-11-28',
      '2026-11-29',
      '2026-11-30',
      '2026-12-01',
      '2026-12-02',
    ])
  })

  it('returns an empty list for a non-positive count', () => {
    expect(recentLocalDates(0)).toEqual([])
  })
})
