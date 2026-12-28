import * as Cloudflare from '@alchemy.run/cloudflare'
import * as Alchemy from 'alchemy'
import { Effect } from 'effect'

import PrintingPress from './src/worker.ts'

export default Alchemy.Stack(
  'MorningPaper',
  {
    providers: Cloudflare.providers(),
    state: Alchemy.localState(),
  },
  Effect.gen(function* () {
    const worker = yield* PrintingPress
    return { url: worker.url.as<string>() }
  }),
)
