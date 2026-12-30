import { defaultFallbacks, prepare, render, type ImagesInput, type NodeInput } from 'takumi-pdf'

import { newspaperPdfOptions } from './NewspaperPdfOptions.ts'

const loadFallbacks = defaultFallbacks()

export async function renderNewspaperPdf({
  node,
  images,
  signal,
}: {
  readonly node: NodeInput
  readonly images?: ImagesInput
  readonly signal?: AbortSignal
}) {
  const document = await prepare(node, { ...newspaperPdfOptions, images, loadFallbacks, signal })
  return render(document, { signal })
}
