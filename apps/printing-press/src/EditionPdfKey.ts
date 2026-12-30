import { Schema } from 'effect'

import { EditionDate } from './Dates.ts'

const prefix = 'editions/'
const suffix = '.pdf'

export const EditionPdfKey = Schema.TemplateLiteralParser([prefix, EditionDate, suffix])

export type EditionPdfKey = typeof EditionPdfKey.Encoded

export const editionPdfKey = (date: EditionDate): EditionPdfKey => `${prefix}${date}${suffix}`
