import type { DailyWeatherForecast } from '../Weather.ts'

export function WeatherSection({ forecast }: { readonly forecast: DailyWeatherForecast }) {
  return (
    <section style={{ breakInside: 'avoid' }}>
      <h2 tw='mb-2 text-2xl font-bold'>Weather</h2>
      <p tw='mb-3 text-base leading-relaxed'>{forecast.summary}</p>
      <p tw='text-sm'>
        Low {forecast.lowCelsius} °C · High {forecast.highCelsius} °C
      </p>
    </section>
  )
}
