import { Match } from 'effect'

import type { DailyWeatherForecast } from '../Weather.ts'

const iconForCondition = Match.type<DailyWeatherForecast['condition']>().pipe(
  Match.literalsExhaustive({
    sunny: () => '☀️',
    cloudy: () => '☁️',
    'partly-cloudy': () => '🌤️',
    rainy: () => '🌧️',
    snowy: () => '🌨️',
  }),
)

export function WeatherSection({ forecast }: { readonly forecast: DailyWeatherForecast }) {
  return (
    <section style={{ breakInside: 'avoid' }}>
      <h2 tw='mb-2 text-2xl font-bold'>Weather</h2>
      <p tw='text-xl'>
        <span tw='mr-2'>{iconForCondition(forecast.condition)}</span>
        <span>
          <b>{forecast.highFahrenheit}</b> <span tw='text-black/50'>{forecast.lowFahrenheit}</span>
        </span>
      </p>
    </section>
  )
}
