import { Effect, Layer } from 'effect'
import { PDFDocument } from 'pdf-lib'
import { render } from 'takumi-pdf'

import {
  NewspaperRenderer,
  NewspaperRenderError,
  type EditionContent,
} from './NewspaperRenderer.ts'
import { newspaperPdfOptions } from './pdf/NewspaperPdfOptions.ts'
import { WeatherSection } from './pdf/WeatherSection.tsx'

const newspaperPage = ({ date, weather }: EditionContent) => (
  <main>
    <header tw='mb-6 border-b-2 border-black pb-3'>
      <p tw='mb-2 text-sm'>{date}</p>
      <h1 tw='text-5xl font-bold'>Morning Paper</h1>
    </header>
    <WeatherSection forecast={weather} />
  </main>
)

export const layer = Layer.succeed(NewspaperRenderer, {
  renderPdf: Effect.fn('NewspaperRenderer.renderPdf')(({ content, crosswordPdf }) =>
    Effect.tryPromise({
      try: async () => {
        const crossword = await PDFDocument.load(crosswordPdf)
        const newspaper = await PDFDocument.load(
          await render(newspaperPage(content), newspaperPdfOptions),
        )
        const pages = await newspaper.copyPages(crossword, crossword.getPageIndices())
        for (const page of pages) {
          newspaper.addPage(page)
        }
        return newspaper.save()
      },
      catch: (cause) => new NewspaperRenderError({ cause }),
    }),
  ),
})
