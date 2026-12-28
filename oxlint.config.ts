import { compose, node, vitest } from '@macklinu/oxlint-config'

const config = {
  ...compose(node, vitest),
  ignorePatterns: ['repos/**'],
}

export default config
