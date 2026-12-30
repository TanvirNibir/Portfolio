import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchAurora, fetchWeather, sunAt } from '@/features/forest/finland'

const answer = (body, ok = true) =>
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({ ok, status: ok ? 200 : 503, json: async () => body })),
  )

afterEach(() => vi.unstubAllGlobals())

describe('the sun over Helsinki', () => {
  it('stands low in the south at noon in winter', () => {
    const { height, azimuth } = sunAt(new Date('2026-12-21T10:19:00Z'))
    expect(height).toBeCloseTo(6.4, 0)
    expect(Math.abs(azimuth - 180)).toBeLessThan(2)
  })

  it('stands high at noon in summer', () => {
    expect(sunAt(new Date('2026-06-21T10:22:00Z')).height).toBeCloseTo(53.3, 0)
  })

  it('is far below the horizon on a winter night', () => {
    expect(sunAt(new Date('2026-12-21T22:20:00Z')).height).toBeLessThan(-50)
  })

  it('rises in the east and sets in the west', () => {
    expect(sunAt(new Date('2026-03-20T06:00:00Z')).azimuth).toBeLessThan(180)
    expect(sunAt(new Date('2026-03-20T15:00:00Z')).azimuth).toBeGreaterThan(180)
  })
})

describe('live weather', () => {
  const current = {
    temperature_2m: -3.6,
    weather_code: 73,
    cloud_cover: 80,
    snowfall: 0.4,
    wind_speed_10m: 12,
  }

  it('is turned into what the sky needs', async () => {
    answer({ current })
    expect(await fetchWeather()).toEqual({
      temperature: -4,
      words: 'snow',
      clouds: 0.8,
      snowing: true,
      wind: 12,
    })
  })

  it.each([
    [0, 'clear', false],
    [61, 'rain', false],
    [81, 'rain showers', false],
    [86, 'snow showers', true],
  ])('reads weather code %i as %s', async (code, words, snowing) => {
    answer({ current: { ...current, weather_code: code } })
    expect(await fetchWeather()).toMatchObject({ words, snowing })
  })

  it('reports a service that is down', async () => {
    answer({}, false)
    await expect(fetchWeather()).rejects.toThrow('503')
  })
})

describe('northern lights', () => {
  it.each([
    [1, 0],
    [4, 0.5],
    [9, 1],
  ])('has the right strength for a K index of %i', async (kp, strength) => {
    answer([{ estimated_kp: 0 }, { estimated_kp: kp }])
    expect(await fetchAurora()).toBe(strength)
  })
})
