import { DateTime, Option, Schema } from 'effect'

const timeZone = 'America/Detroit'

export const CalendarDate = Schema.String.check(
  Schema.isPattern(/^\d{4}-\d{2}-\d{2}$/u),
  Schema.makeFilter(
    (value) => {
      const date = DateTime.make(value)
      return Option.isSome(date) && DateTime.formatIsoDateUtc(date.value) === value
    },
    { expected: 'a valid calendar date' },
  ),
)

// The edition date is the calendar day in America/Detroit, not a UTC timestamp.
export const EditionDate = CalendarDate.pipe(Schema.brand('EditionDate'))
export type EditionDate = typeof EditionDate.Type

export const firstThreeOfMonth = (date: DateTime.DateTime): string =>
  DateTime.format(date, { month: 'long', timeZone }).slice(0, 3)

export const twoDigitDayOfMonth = (date: DateTime.DateTime): string =>
  DateTime.format(date, { day: '2-digit', timeZone })

export const lastTwoDigitsOfYear = (date: DateTime.DateTime): string =>
  DateTime.format(date, { year: '2-digit', timeZone })
