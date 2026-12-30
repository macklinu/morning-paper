import * as Cloudflare from '@alchemy.run/cloudflare'
import { Config, Effect } from 'effect'
import * as HttpServerRequest from 'effect/http/HttpServerRequest'
import * as HttpServerResponse from 'effect/http/HttpServerResponse'

import { Database, Issues } from './resources.ts'

export default class PrintingPress extends Cloudflare.Worker<PrintingPress>()(
  'PrintingPress',
  {
    main: import.meta.url,
    rules: [{ type: 'Data', globs: ['**/arimo-latin-wght-normal.woff2'] }],
    dev: { port: Config.Number('PRINTING_PRESS_PORT').pipe(Config.withDefault(8787)) },
  },
  Effect.gen(function* () {
    const database = yield* Database
    const issues = yield* Issues
    const db = yield* Cloudflare.D1.QueryDatabase(database)
    const bucket = yield* Cloudflare.R2.ReadWriteBucket(issues)

    return {
      fetch: Effect.gen(function* () {
        const request = yield* HttpServerRequest.HttpServerRequest
        const url = new URL(request.url, 'http://localhost')
        if (request.method !== 'GET' || url.pathname !== '/health') {
          return HttpServerResponse.empty({ status: 404 })
        }

        yield* db.prepare('SELECT 1').first()
        yield* bucket.list({ limit: 1 })
        return HttpServerResponse.empty({ status: 204 })
      }).pipe(
        Effect.catchCause((cause) =>
          Effect.logError('Printing Press binding check failed', cause).pipe(
            Effect.as(HttpServerResponse.empty({ status: 503 })),
          ),
        ),
      ),
    }
  }).pipe(
    Effect.provide([Cloudflare.D1.QueryDatabaseBinding, Cloudflare.R2.ReadWriteBucketBinding]),
  ),
) {}
