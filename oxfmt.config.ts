import baseConfig from '@macklinu/oxfmt-config'

const config = {
  ...baseConfig,
  ignorePatterns: [...(baseConfig.ignorePatterns ?? []), 'repos/**'],
}

export default config
