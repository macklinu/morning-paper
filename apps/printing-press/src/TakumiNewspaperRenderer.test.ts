import { expect, layer } from '@effect/vitest'
import { Effect, Schema } from 'effect'
import { PDFDocument } from 'pdf-lib'

import { EditionDate } from './Dates.ts'
import { NewspaperRenderer, NewspaperRenderError } from './NewspaperRenderer.ts'
import { layer as takumi } from './TakumiNewspaperRenderer.tsx'

const content = {
  date: Schema.decodeSync(EditionDate)('2026-12-30'),
  weather: { lowCelsius: -3, highCelsius: 2, summary: 'Snow' },
}

layer(takumi)('TakumiNewspaperRenderer', (it) => {
  it.effect('appends crossword pages in order without resizing them', () =>
    Effect.gen(function* () {
      const crossword = yield* Effect.tryPromise(() => PDFDocument.create())
      crossword.addPage([420, 610])
      crossword.addPage([430, 620])
      const crosswordPdf = yield* Effect.tryPromise(() => crossword.save())

      const renderer = yield* NewspaperRenderer
      const pdf = yield* renderer.renderPdf({ content, crosswordPdf })
      const edition = yield* Effect.tryPromise(() => PDFDocument.load(pdf))

      expect(edition.getPages().map((page) => page.getSize())).toEqual([
        { width: 612, height: 792 },
        { width: 420, height: 610 },
        { width: 430, height: 620 },
      ])
    }),
  )

  it.effect('fails rendering when the crossword is not a PDF', () =>
    Effect.gen(function* () {
      const renderer = yield* NewspaperRenderer
      const error = yield* Effect.flip(
        renderer.renderPdf({
          content,
          crosswordPdf: new TextEncoder().encode('<h1>Sign in</h1>'),
        }),
      )
      expect(error).toBeInstanceOf(NewspaperRenderError)
    }),
  )
})
