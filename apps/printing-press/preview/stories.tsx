import type { ReactElement } from 'react'

import { WeatherSection } from '../src/pdf/WeatherSection.tsx'

type Story = {
  readonly label: string
  readonly render: () => ReactElement
}

export const stories = {
  weather: {
    label: 'Weather',
    render: () => (
      <WeatherSection
        forecast={{ lowCelsius: -3, highCelsius: 2, summary: 'Light snow in the morning.' }}
      />
    ),
  },
  'weather-long': {
    label: 'Weather with a long summary',
    render: () => (
      <WeatherSection
        forecast={{
          lowCelsius: -12,
          highCelsius: -5,
          summary:
            'Lake-effect snow will make the morning commute slow, especially west of Detroit. Temperatures stay below freezing all day. Winds ease in the afternoon, but untreated sidewalks are likely to stay icy through the evening.',
        }}
      />
    ),
  },
} satisfies Record<string, Story>
