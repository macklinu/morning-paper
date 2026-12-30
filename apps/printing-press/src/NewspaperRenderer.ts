import { Context, Schema, type Effect } from 'effect'

import { EditionDate } from './Dates.ts'
import { DailyWeatherForecast } from './Weather.ts'

export const EditionContent = Schema.Struct({
  date: EditionDate,
  weather: DailyWeatherForecast,
})
export type EditionContent = typeof EditionContent.Type

export class NewspaperRenderError extends Schema.TaggedError<
  NewspaperRenderError,
  { readonly brand: unique symbol }
>()('NewspaperRenderError', { cause: Schema.Defect() }) {}

export class NewspaperRenderer extends Context.Service<
  NewspaperRenderer,
  {
    readonly renderPdf: (options: {
      readonly content: EditionContent
      readonly crosswordPdf: Uint8Array
    }) => Effect.Effect<Uint8Array, NewspaperRenderError>
  }
>()('@morning-paper/printing-press/NewspaperRenderer') {}
