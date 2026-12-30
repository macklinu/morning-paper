import { compose, node, vitest, typeAware, type ConfigLayer } from '@macklinu/oxlint-config'
import * as effect from '@macklinu/oxlint-config/effect'

const config = {
  ...compose(effect.strict, node, typeAware, vitest),
  ignorePatterns: ['repos/**'],
} satisfies ConfigLayer

export default config
