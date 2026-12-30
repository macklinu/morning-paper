import { readFileSync } from 'node:fs'

export default readFileSync(
  new URL(import.meta.resolve('@fontsource-variable/arimo/files/arimo-latin-wght-normal.woff2')),
)
