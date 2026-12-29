import { useEffect, useState } from 'react'

const format = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Helsinki',
  hour: '2-digit',
  minute: '2-digit',
})

/** The time where Tanvir is. */
export default function LocalTime() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 5000)
    return () => clearInterval(timer)
  }, [])

  const [hours, minutes] = format.format(now).split(':')
  return (
    <time className="clock">
      {hours}
      <span>:</span>
      {minutes}
    </time>
  )
}
