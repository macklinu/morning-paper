import type { RenderOptions } from 'takumi-pdf'

import arimo from '#arimo'

export const newspaperPdfOptions = {
  size: 'letter' as const,
  fonts: [{ name: 'Arimo', data: arimo }],
  fontFamilies: ['Arimo'],
  css: '@import "tailwindcss"; html { font-family: Arimo, sans-serif; }',
} satisfies RenderOptions
