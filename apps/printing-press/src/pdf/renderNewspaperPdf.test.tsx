import { Buffer } from 'node:buffer'
import { createServer } from 'node:http'

import * as NodeHttpServer from '@effect/platform-node/NodeHttpServer'
import { expect, it } from '@effect/vitest'
import { Effect } from 'effect'
import { HttpServer, HttpServerResponse } from 'effect/http'
import { PDFDocument, PDFName, PDFNumber, PDFRawStream } from 'pdf-lib'

import { renderNewspaperPdf } from './renderNewspaperPdf.ts'

const png =
  'iVBORw0KGgoAAAANSUhEUgAAAAIAAAABCAIAAAB7QOjdAAAAD0lEQVR4nGOw2ff//wJHAA2fA9rakqHDAAAAAElFTkSuQmCC'

const embeddedImageSizes = Effect.fnUntraced(function* (src: string) {
  const bytes = yield* Effect.tryPromise((signal) =>
    renderNewspaperPdf({ node: <img src={src} width={32} height={16} />, signal }),
  )
  const pdf = yield* Effect.tryPromise(() => PDFDocument.load(bytes))
  return pdf.context.enumerateIndirectObjects().flatMap(([, object]) => {
    if (
      !(object instanceof PDFRawStream) ||
      object.dict.get(PDFName.of('Subtype')) !== PDFName.of('Image')
    ) {
      return []
    }
    return [
      [
        object.dict.lookup(PDFName.of('Width'), PDFNumber).asNumber(),
        object.dict.lookup(PDFName.of('Height'), PDFNumber).asNumber(),
      ],
    ]
  })
})

it.effect('embeds a JSX image from an HTTP URL', () =>
  Effect.gen(function* () {
    const server = yield* NodeHttpServer.make(createServer, { host: '127.0.0.1', port: 0 })
    yield* server.serve(
      Effect.succeed(
        HttpServerResponse.uint8Array(Buffer.from(png, 'base64'), { contentType: 'image/png' }),
      ),
    )

    const url = `${HttpServer.formatAddress(server.address)}/illustration.png`
    expect(yield* embeddedImageSizes(url)).toContainEqual([2, 1])
  }),
)

it.effect('embeds a JSX image from a data URL', () =>
  Effect.gen(function* () {
    expect(yield* embeddedImageSizes(`data:image/png;base64,${png}`)).toContainEqual([2, 1])
  }),
)
