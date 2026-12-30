import { Context, Schema, type Effect } from 'effect'

import type { EditionDate } from './Dates.ts'

const TeamScore = Schema.Struct({
  team: Schema.NonEmptyString,
  score: Schema.Int.check(Schema.isGreaterThanOrEqualTo(0)),
})

export const DetroitGameResult = Schema.Struct({
  league: Schema.Literals(['MLB', 'NBA', 'NFL', 'NHL']),
  home: TeamScore,
  away: TeamScore,
})
export type DetroitGameResult = typeof DetroitGameResult.Type

export class DetroitScoreboardError extends Schema.TaggedError<
  DetroitScoreboardError,
  { readonly brand: unique symbol }
>()('DetroitScoreboardError', { cause: Schema.Defect() }) {}

export class DetroitScoreboard extends Context.Service<
  DetroitScoreboard,
  {
    readonly finalsOn: (
      date: EditionDate,
    ) => Effect.Effect<readonly DetroitGameResult[], DetroitScoreboardError>
  }
>()('@morning-paper/printing-press/DetroitScoreboard') {}
