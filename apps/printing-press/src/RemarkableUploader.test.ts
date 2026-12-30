import { expect, layer } from '@effect/vitest'
import { Context, Effect, Layer } from 'effect'
import { PDFDocument } from 'pdf-lib'
import { Client, SessionToken } from 'rmapi-js'
import { FakeCloud, sessionToken, testHosts } from 'rmapi-js/testing'

import { layerRmapi, RemarkableUploader } from './RemarkableUploader.ts'

class RemarkableFixture extends Context.Service<
  RemarkableFixture,
  { readonly cloud: FakeCloud; readonly client: Client }
>()('@morning-paper/printing-press/RemarkableUploader.test/RemarkableFixture') {}

const fixture = Layer.unwrap(
  Effect.sync(() => {
    const cloud = new FakeCloud()
    const client = Client.fromSession(SessionToken.parse(sessionToken()), {
      ...testHosts(),
      fetch: cloud.fetch,
      connect: cloud.connect,
    })
    return Layer.mergeAll(layerRmapi(client), Layer.succeed(RemarkableFixture, { cloud, client }))
  }),
)

layer(fixture, { buildPerTest: true })('RemarkableUploader', (it) => {
  it.effect('creates a new reMarkable PDF with the edition title and original bytes', () =>
    Effect.gen(function* () {
      const { cloud, client } = yield* RemarkableFixture
      const uploader = yield* RemarkableUploader
      const edition = yield* Effect.tryPromise(() => PDFDocument.create())
      edition.addPage()
      const pdf = yield* Effect.tryPromise(() => edition.save())
      const title = 'Morning Paper 2026-12-30'

      const { documentId } = yield* uploader.uploadPdf({ title, pdf })

      const { items } = yield* Effect.tryPromise(() => client.listItems())
      expect(items.map(({ item, metadata }) => [item.id, metadata.name])).toEqual([
        [documentId, title],
      ])
      expect(cloud.file(documentId, `${documentId}.pdf`)).toEqual(pdf)
    }),
  )
})
