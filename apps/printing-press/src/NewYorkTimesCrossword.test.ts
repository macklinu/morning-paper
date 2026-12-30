import { expect, test } from '@effect/vitest'
import { Schema } from 'effect'

import { CrosswordDownloadError } from './NewYorkTimesCrossword.ts'

test('preserves the download failure and its cause after serialization', () => {
  const failure = new CrosswordDownloadError({ cause: new Error('Expected a PDF, received HTML') })

  const encoded = Schema.encodeSync(CrosswordDownloadError)(failure)
  const decoded = Schema.decodeSync(CrosswordDownloadError)(encoded)

  expect(decoded).toBeInstanceOf(CrosswordDownloadError)
  expect(decoded.cause).toMatchObject({ message: 'Expected a PDF, received HTML' })
})
