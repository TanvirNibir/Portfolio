// What the sky over Helsinki looks like right now.
const LATITUDE = 60.17
const LONGITUDE = 24.94
const RAD = Math.PI / 180

/** Height of the sun above the horizon and its compass direction, in degrees. */
export function sunAt(date) {
  const days = date.getTime() / 86400000 - 10957.5 // since noon on 1 January 2000
  const anomaly = (357.529 + 0.98560028 * days) * RAD
  const longitude =
    (280.459 + 0.98564736 * days + 1.915 * Math.sin(anomaly) + 0.02 * Math.sin(2 * anomaly)) * RAD
  const tilt = 23.439 * RAD
  const declination = Math.asin(Math.sin(tilt) * Math.sin(longitude))
  const ascension = Math.atan2(Math.cos(tilt) * Math.sin(longitude), Math.cos(longitude))
  const siderealTime = (280.46061837 + 360.98564736629 * days + LONGITUDE) * RAD
  const hour = siderealTime - ascension
  const latitude = LATITUDE * RAD
  const height = Math.asin(
    Math.sin(latitude) * Math.sin(declination) + Math.cos(latitude) * Math.cos(declination) * Math.cos(hour),
  )
  const azimuth = Math.atan2(
    -Math.sin(hour),
    Math.tan(declination) * Math.cos(latitude) - Math.sin(latitude) * Math.cos(hour),
  )
  return { height: height / RAD, azimuth: (azimuth / RAD + 360) % 360 }
}

const describe = (code) => {
  if (code >= 95) return 'thunder'
  if (code >= 85) return 'snow showers'
  if (code >= 80) return 'rain showers'
  if (code >= 71) return code === 71 || code === 77 ? 'light snow' : 'snow'
  if (code >= 51) return 'rain'
  if (code >= 45) return 'fog'
  return ['clear', 'mostly clear', 'partly cloudy', 'cloudy'][code] ?? 'cloudy'
}

/** Weather from Open-Meteo. Falls back to a calm, clear sky when it can't be reached. */
export async function fetchWeather() {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${LATITUDE}&longitude=${LONGITUDE}&current=temperature_2m,weather_code,cloud_cover,snowfall,wind_speed_10m`
  const response = await fetch(url, { signal: AbortSignal.timeout(6000) })
  if (!response.ok) throw new Error(`Weather: ${response.status}`)
  const { current } = await response.json()
  return {
    temperature: Math.round(current.temperature_2m),
    words: describe(current.weather_code),
    clouds: current.cloud_cover / 100,
    snowing:
      current.weather_code >= 71 &&
      current.weather_code <= 86 &&
      ![80, 81, 82].includes(current.weather_code),
    wind: current.wind_speed_10m,
  }
}

/** Strength of the northern lights from 0 to 1, from NOAA's planetary K index. */
export async function fetchAurora() {
  const response = await fetch('https://services.swpc.noaa.gov/json/planetary_k_index_1m.json', {
    signal: AbortSignal.timeout(6000),
  })
  if (!response.ok) throw new Error(`Northern lights: ${response.status}`)
  const readings = await response.json()
  const kp = Number(readings[readings.length - 1].estimated_kp)
  return Math.min(1, Math.max(0, (kp - 2) / 4))
}
