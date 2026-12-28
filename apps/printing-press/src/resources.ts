import * as Cloudflare from '@alchemy.run/cloudflare'

export const Database = Cloudflare.D1.Database('MorningPaper')

export const Issues = Cloudflare.R2.Bucket('Issues')
