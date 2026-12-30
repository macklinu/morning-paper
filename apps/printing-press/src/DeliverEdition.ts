import * as Cloudflare from '@alchemy.run/cloudflare'
import { Effect, Schema } from 'effect'

import { EditionPdfKey } from './EditionPdfKey.ts'
import { RemarkableUploader } from './RemarkableUploader.ts'
import { Issues } from './resources.ts'

export class EditionPdfNotFound extends Schema.TaggedError<
  EditionPdfNotFound,
  { readonly brand: unique symbol }
>()('EditionPdfNotFound', { key: Schema.String }) {}

export class DeliverEdition extends Cloudflare.Workflow<DeliverEdition>()(
  'DeliverEdition',
  Effect.gen(function* () {
    const archive = yield* Cloudflare.R2.ReadBucket(yield* Issues)
    const uploader = yield* RemarkableUploader

    return Effect.fn('DeliverEdition.run')(function* ({ key }: { readonly key: EditionPdfKey }) {
      const [, date] = yield* Schema.decodeEffect(EditionPdfKey)(key)

      return yield* Cloudflare.Workflows.task(
        'upload-edition-to-remarkable',
        Effect.gen(function* () {
          const object = yield* archive.get(key)
          if (!object) {
            return yield* new EditionPdfNotFound({ key })
          }
          const pdf = new Uint8Array(yield* object.arrayBuffer())
          return yield* uploader.uploadPdf({ title: `Morning Paper ${date}`, pdf })
        }),
        // Upload creates a document. Retrying after a lost response can create a duplicate.
        { retries: { limit: 0, delay: '1 second' } },
      )
    })
  }),
) {}
