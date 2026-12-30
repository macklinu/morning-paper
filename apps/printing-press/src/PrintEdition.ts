import * as Cloudflare from '@alchemy.run/cloudflare'
import { Effect, Schema } from 'effect'

import { EditionDate } from './Dates.ts'
import { editionPdfKey } from './EditionPdfKey.ts'
import { NewspaperRenderer } from './NewspaperRenderer.ts'
import { NewYorkTimesCrossword } from './NewYorkTimesCrossword.ts'
import { Issues } from './resources.ts'
import { Coordinates, Weather } from './Weather.ts'

export const PrintEditionRequest = Schema.Struct({
  date: EditionDate,
  weatherLocation: Coordinates,
})

export class PrintEdition extends Cloudflare.Workflow<PrintEdition>()(
  'PrintEdition',
  Effect.gen(function* () {
    const weather = yield* Weather
    const crossword = yield* NewYorkTimesCrossword
    const renderer = yield* NewspaperRenderer
    const archive = yield* Cloudflare.R2.ReadWriteBucket(yield* Issues)

    return Effect.fn('PrintEdition.run')(function* (input: typeof PrintEditionRequest.Encoded) {
      const { date, weatherLocation } = yield* Schema.decodeEffect(PrintEditionRequest)(input)
      const key = editionPdfKey(date)

      // Keep PDF bytes in R2 instead of returning them in a durable step result.
      return yield* Cloudflare.Workflows.task(
        'render-and-archive-edition',
        Effect.gen(function* () {
          if (yield* archive.head(key)) {
            return { key }
          }

          const { forecast, crosswordPdf } = yield* Effect.all(
            {
              forecast: weather.forecastForDate({ date, coordinates: weatherLocation }),
              crosswordPdf: crossword.fetchPdf(date),
            },
            { concurrency: 2 },
          )
          const pdf = yield* renderer.renderPdf({
            content: { date, weather: forecast },
            crosswordPdf,
          })

          // If another run wrote the edition first, its PDF is the archived copy.
          yield* archive.put(key, pdf, {
            onlyIf: { etagDoesNotMatch: '*' },
            httpMetadata: { contentType: 'application/pdf' },
          })
          return { key }
        }),
      )
    })
  }),
) {}
