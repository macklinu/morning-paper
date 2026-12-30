import { Context, Schema, type Effect } from 'effect'

import type { EditionDate } from './Dates.ts'

export class CrosswordDownloadError extends Schema.TaggedError<
  CrosswordDownloadError,
  { readonly brand: unique symbol }
>()('CrosswordDownloadError', { cause: Schema.Defect() }) {}

export class NewYorkTimesCrossword extends Context.Service<
  NewYorkTimesCrossword,
  {
    readonly fetchPdf: (date: EditionDate) => Effect.Effect<Uint8Array, CrosswordDownloadError>
  }
>()('@morning-paper/printing-press/NewYorkTimesCrossword') {}
