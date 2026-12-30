import { Context, Schema, type Effect } from 'effect'

import type { EditionDate } from './Dates.ts'

export const Coordinates = Schema.Struct({
  latitude: Schema.Finite.check(Schema.isBetween({ minimum: -90, maximum: 90 })),
  longitude: Schema.Finite.check(Schema.isBetween({ minimum: -180, maximum: 180 })),
})
export type Coordinates = typeof Coordinates.Type

export const DailyWeatherForecast = Schema.Struct({
  lowFahrenheit: Schema.Finite,
  highFahrenheit: Schema.Finite,
  condition: Schema.Literals(['sunny', 'rainy', 'cloudy', 'partly-cloudy', 'snowy']),
}).check(
  Schema.makeFilter(({ lowFahrenheit, highFahrenheit }) => lowFahrenheit <= highFahrenheit, {
    expected: 'a daily high at or above the low',
  }),
)
export type DailyWeatherForecast = typeof DailyWeatherForecast.Type

export class WeatherForecastError extends Schema.TaggedError<
  WeatherForecastError,
  { readonly brand: unique symbol }
>()('WeatherForecastError', { cause: Schema.Defect() }) {}

export class Weather extends Context.Service<
  Weather,
  {
    readonly forecastForDate: (options: {
      readonly date: EditionDate
      readonly coordinates: Coordinates
    }) => Effect.Effect<DailyWeatherForecast, WeatherForecastError>
  }
>()('@morning-paper/printing-press/Weather') {}
