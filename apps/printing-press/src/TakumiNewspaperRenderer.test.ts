import { expect, layer } from '@effect/vitest'
import { Effect, Schema } from 'effect'
import { PDFDocument } from 'pdf-lib'
import { defaultFallbacks } from 'takumi-pdf'

import { EditionDate } from './Dates.ts'
import {
  NewspaperRenderer,
  NewspaperRenderError,
  type EditionContent,
} from './NewspaperRenderer.ts'
import { layerWithImages } from './TakumiNewspaperRenderer.tsx'

const content = {
  date: Schema.decodeSync(EditionDate)('2026-12-30'),
  weather: { lowFahrenheit: 26, highFahrenheit: 36, condition: 'snowy' },
} satisfies EditionContent

const snowAsset = (await defaultFallbacks()([{ type: 'emoji', grapheme: '🌨️' }]))?.at(0)
if (snowAsset?.type !== 'image') {
  throw new Error('Takumi has no image fallback for the snow emoji')
}

const snowSvg = new TextEncoder().encode(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12"><circle cx="6" cy="6" r="5" fill="#5DADEC"/></svg>',
)
const takumi = layerWithImages([{ src: snowAsset.src, data: snowSvg }])

layer(takumi)('TakumiNewspaperRenderer', (it) => {
  it.effect('renders a weather emoji and appends crossword pages without resizing them', () =>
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
