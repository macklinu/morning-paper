import { Context, Effect, Layer, Schema } from 'effect'
import type { Client } from 'rmapi-js'

export class RemarkableUploadError extends Schema.TaggedError<
  RemarkableUploadError,
  { readonly brand: unique symbol }
>()('RemarkableUploadError', { cause: Schema.Defect() }) {}

export class RemarkableUploader extends Context.Service<
  RemarkableUploader,
  {
    readonly uploadPdf: (options: {
      readonly title: string
      readonly pdf: Uint8Array
    }) => Effect.Effect<{ readonly documentId: string }, RemarkableUploadError>
  }
>()('@morning-paper/printing-press/RemarkableUploader') {}

export const layerRmapi = (client: Client) =>
  Layer.succeed(RemarkableUploader, {
    uploadPdf: Effect.fn('RemarkableUploader.uploadPdf')(({ title, pdf }) =>
      Effect.tryPromise({
        try: async () => {
          const document = await client.createDocument(title, { kind: 'pdf', body: pdf })
          return { documentId: document.id }
        },
        catch: (cause) => new RemarkableUploadError({ cause }),
      }),
    ),
  })
