import { randomUUID } from 'node:crypto'
import { createServer, type ServerResponse } from 'node:http'

import { render } from 'takumi-pdf'

import { newspaperPdfOptions } from '../src/pdf/NewspaperPdfOptions.ts'
import { stories } from './stories.tsx'

const host = '127.0.0.1'
const port = 8788
const origin = `http://${host}:${port}`
const pdfPath = '/story.pdf'
const etag = `"${randomUUID()}"`
const pdfHeaders = { 'Content-Type': 'application/pdf', ETag: etag }
type StoryId = keyof typeof stories
const pdfs = new Map<StoryId, Promise<Uint8Array>>()
const storyLinks = Object.entries(stories)

const isStoryId = (id: string): id is StoryId => Object.hasOwn(stories, id)

const escapeText = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

function previewPage(selectedId: StoryId) {
  const links = storyLinks
    .map(([id, { label }]) => {
      const current = id === selectedId ? ' aria-current="page"' : ''
      return `<li><a href="/?story=${encodeURIComponent(id)}"${current}>${escapeText(label)}</a></li>`
    })
    .join('')

  return `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>PDF story preview</title>
<style>
  :root { color-scheme: light dark; }
  body { margin: 0; display: grid; grid-template-columns: minmax(12rem, 16rem) minmax(0, 1fr); height: 100dvh; font: menu; }
  nav { padding: 1rem; overflow: auto; border-inline-end: 1px solid GrayText; }
  h1 { margin: 0 0 1rem; font-size: 1rem; }
  ul { margin: 0; padding: 0; list-style: none; }
  a { display: block; padding: .4rem 0; overflow-wrap: anywhere; }
  a[aria-current="page"] { font-weight: bold; }
  iframe { width: 100%; height: 100%; border: 0; }
  @media (max-width: 40rem) {
    body { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr); }
    nav { max-height: 35dvh; border-inline-end: 0; border-block-end: 1px solid GrayText; }
  }
</style>
<nav aria-label="Stories">
  <h1>PDF stories</h1>
  <ul>${links}</ul>
</nav>
<iframe title="Story PDF" src="${pdfPath}?story=${encodeURIComponent(selectedId)}"></iframe>
<script type="module">
  const frame = document.querySelector('iframe');
  const pdfUrl = new URL(frame.src);
  let etag = ${JSON.stringify(etag)};
  setInterval(async () => {
    // The server can be briefly unavailable while Bun restarts.
    const response = await fetch(pdfUrl, {
      method: 'HEAD',
      signal: AbortSignal.timeout(900),
    }).catch(() => null);
    const next = response?.headers.get('etag');
    if (response?.ok && next && next !== etag) {
      etag = next;
      pdfUrl.searchParams.set('v', etag);
      frame.src = pdfUrl.href;
    }
  }, 1000);
</script>
</html>`
}

async function servePdf(id: StoryId, response: ServerResponse) {
  let pdf: Uint8Array
  try {
    let pending = pdfs.get(id)
    if (!pending) {
      pending = render(stories[id].render(), newspaperPdfOptions)
      pdfs.set(id, pending)
    }
    pdf = await pending
  } catch (error) {
    pdfs.delete(id)
    response
      .writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' })
      .end(error instanceof Error ? error.message : String(error))
    return
  }

  response.writeHead(200, pdfHeaders).end(pdf)
}

createServer((request, response) => {
  response.setHeader('Cache-Control', 'no-store')
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end()
    return
  }

  const url = URL.parse(request.url ?? '/', origin)
  if (url?.pathname !== '/' && url?.pathname !== pdfPath) {
    response.writeHead(404).end()
    return
  }

  const id = url.searchParams.get('story') ?? 'weather'
  if (!isStoryId(id)) {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Unknown story')
    return
  }

  if (url.pathname === '/') {
    response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
    response.end(request.method === 'HEAD' ? undefined : previewPage(id))
    return
  }

  if (request.method === 'HEAD') {
    response.writeHead(200, pdfHeaders).end()
    return
  }

  void servePdf(id, response)
}).listen(port, host, () => {
  process.stdout.write(`PDF story preview: ${origin}/\n`)
})
