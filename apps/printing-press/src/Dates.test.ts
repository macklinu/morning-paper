import { describe, test, expect } from '@effect/vitest'
import { assertTrue } from '@effect/vitest/utils'
import { DateTime, Option, Result, Schema } from 'effect'

import { EditionDate, firstThreeOfMonth } from './Dates'

describe('firstThreeOfMonth()', () => {
  test.each([
    ['01', 'Jan'],
    ['02', 'Feb'],
    ['03', 'Mar'],
  ] as const)('returns %s for %s', (isoMonth, expectedFirstThree) => {
    const date = DateTime.makeZoned(`2026-${isoMonth}-01T15:00:00Z`, {
      timeZone: 'America/Detroit',
    })
    assertTrue(Option.isSome(date))
    expect(firstThreeOfMonth(date.value)).toEqual(expectedFirstThree)
  })
})

describe('EditionDate', () => {
  test('accepts a leap day without converting it to a timestamp', () => {
    expect(Schema.decodeSync(EditionDate)('2024-02-29')).toBe('2024-02-29')
  })

  test.each(['2026-02-29', '2026-04-31', '2026-1-01', '2026-01-01T05:00:00Z'])(
    'rejects %s',
    (input) => {
      expect(Result.isFailure(Schema.decodeResult(EditionDate)(input))).toBe(true)
    },
  )
})
