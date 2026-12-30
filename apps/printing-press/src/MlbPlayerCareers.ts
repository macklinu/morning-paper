import { Context, Schema, type Effect } from 'effect'

import { CalendarDate } from './Dates.ts'

const Count = Schema.Int.check(Schema.isGreaterThanOrEqualTo(0))

export const MlbPlayerId = Schema.NonEmptyString.pipe(Schema.brand('MlbPlayerId'))
export type MlbPlayerId = typeof MlbPlayerId.Type

export const MlbPlayerCareer = Schema.Struct({
  id: MlbPlayerId,
  name: Schema.NonEmptyString,
  birthDate: CalendarDate,
  seasons: Schema.Array(
    Schema.Struct({
      year: Schema.Int,
      teams: Schema.NonEmptyArray(Schema.NonEmptyString),
      games: Count,
      batting: Schema.optionalKey(
        Schema.Struct({ plateAppearances: Count, hits: Count, homeRuns: Count }),
      ),
      pitching: Schema.optionalKey(
        Schema.Struct({ outsPitched: Count, strikeouts: Count, earnedRuns: Count }),
      ),
    }),
  ),
})
export type MlbPlayerCareer = typeof MlbPlayerCareer.Type

export class MlbCareerLookupError extends Schema.TaggedError<
  MlbCareerLookupError,
  { readonly brand: unique symbol }
>()('MlbCareerLookupError', { cause: Schema.Defect() }) {}

export class MlbPlayerCareers extends Context.Service<
  MlbPlayerCareers,
  {
    readonly getCareer: (id: MlbPlayerId) => Effect.Effect<MlbPlayerCareer, MlbCareerLookupError>
  }
>()('@morning-paper/printing-press/MlbPlayerCareers') {}
