import type { ReactElement } from 'react'

import { WeatherSection } from '../src/pdf/WeatherSection.tsx'
import type { DailyWeatherForecast } from '../src/Weather.ts'

type Story = {
  readonly label: string
  readonly render: () => ReactElement
}

type WeatherStoryId = 'weather' | `weather-${Exclude<DailyWeatherForecast['condition'], 'snowy'>}`

export const stories = {
  weather: {
    label: 'Weather: snowy',
    render: () => (
      <WeatherSection forecast={{ condition: 'snowy', lowFahrenheit: 22, highFahrenheit: 30 }} />
    ),
  },
  'weather-sunny': {
    label: 'Weather: sunny',
    render: () => (
      <WeatherSection forecast={{ condition: 'sunny', lowFahrenheit: 58, highFahrenheit: 79 }} />
    ),
  },
  'weather-rainy': {
    label: 'Weather: rainy',
    render: () => (
      <WeatherSection forecast={{ condition: 'rainy', lowFahrenheit: 51, highFahrenheit: 59 }} />
    ),
  },
  'weather-cloudy': {
    label: 'Weather: cloudy',
    render: () => (
      <WeatherSection forecast={{ condition: 'cloudy', lowFahrenheit: 45, highFahrenheit: 55 }} />
    ),
  },
  'weather-partly-cloudy': {
    label: 'Weather: partly cloudy',
    render: () => (
      <WeatherSection
        forecast={{ condition: 'partly-cloudy', lowFahrenheit: 53, highFahrenheit: 68 }}
      />
    ),
  },
} satisfies Record<WeatherStoryId, Story> & Record<string, Story>
