// The rules of the Java simulator (github.com/mustah21/Java-simulator-project), rewritten for the browser.
export const defaults = {
  arrivals: 180, // students per hour
  grill: 45, // mean service times in seconds
  vegan: 40,
  normal: 30,
  cashier: 20,
  self: 12,
  coffee: 10,
  selfService: true,
  coffeeBar: true,
  capacity: 20,
}

export const stationNames = {
  grill: 'Grill',
  vegan: 'Vegan',
  normal: 'Normal',
  self: 'Self-service',
  cashier1: 'Cashier 1',
  cashier2: 'Cashier 2',
  coffee: 'Coffee',
}

const exponential = (mean) => -mean * Math.log(1 - Math.random())
const normal = (mean) => {
  const spread = Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random())
  return Math.max(1, mean + spread * Math.sqrt(mean * 0.1))
}

/** Discrete event simulation: time jumps from one event to the next. `settings` may change while it runs. */
export function createCafeteria(settings) {
  let time = 0
  const events = []
  let nextId = 1
  let arrivalsPaused = false
  const stations = Object.fromEntries(
    Object.keys(stationNames).map((id) => [id, { id, queue: [], busy: false, busyTime: 0, since: 0 }]),
  )
  const students = new Map()
  const stats = { served: 0, turnedAway: 0, longest: 0, timeInside: 0 }

  const schedule = (delay, run) => {
    const event = { at: time + delay, run }
    const place = events.findIndex((other) => other.at > event.at)
    if (place < 0) events.push(event)
    else events.splice(place, 0, event)
  }
  const meanOf = (id) => settings[id.startsWith('cashier') ? 'cashier' : id]

  const serve = (station) => {
    if (station.busy || !station.queue.length) return
    station.busy = true
    station.since = time
    schedule(normal(meanOf(station.id)), () => {
      station.busy = false
      station.busyTime += time - station.since
      const student = station.queue.shift()
      serve(station)
      student.then()
      resumeArrivals()
    })
  }
  const join = (id, student, then) => {
    const station = stations[id]
    student.station = id
    student.then = then
    station.queue.push(student)
    stats.longest = Math.max(stats.longest, station.queue.length)
    serve(station)
  }

  const leave = (student) => {
    student.station = 'exit'
    student.leftAt = time
    stats.served++
    stats.timeInside += time - student.cameAt
  }
  const afterPayment = (student) => {
    if (settings.coffeeBar && student.wantsCoffee) join('coffee', student, () => leave(student))
    else leave(student)
  }
  const pay = (student) => {
    const wantsSelf =
      student.paysSelf && settings.selfService && stations.self.queue.length < settings.capacity
    const shorter = stations.cashier1.queue.length < stations.cashier2.queue.length ? 'cashier1' : 'cashier2'
    join(wantsSelf ? 'self' : shorter, student, () => afterPayment(student))
  }

  const mealsFull = () =>
    ['grill', 'vegan', 'normal'].every((id) => stations[id].queue.length >= settings.capacity)
  const arrive = () => {
    const meal = ['grill', 'vegan', 'normal'][
      [0.3, 0.6, 1].findIndex((limit) => Math.random() < limit || limit === 1)
    ]
    if (stations[meal].queue.length < settings.capacity) {
      const student = {
        id: nextId++,
        meal,
        cameAt: time,
        paysSelf: Math.random() < 0.6,
        wantsCoffee: Math.random() < 0.3 || Math.random() < 0.3, // asked twice, as in the original
      }
      students.set(student.id, student)
      join(meal, student, () => pay(student))
    } else stats.turnedAway++
    arrivalsPaused = mealsFull()
    if (!arrivalsPaused) schedule(exponential(3600 / settings.arrivals), arrive)
  }
  const resumeArrivals = () => {
    if (!arrivalsPaused || mealsFull()) return
    arrivalsPaused = false
    schedule(exponential(3600 / settings.arrivals), arrive)
  }
  schedule(exponential(3600 / settings.arrivals), arrive)

  return {
    stations,
    students,
    stats,
    get time() {
      return time
    },
    advance(seconds) {
      const until = time + seconds
      while (events.length && events[0].at <= until) {
        const event = events.shift()
        time = event.at
        event.run()
      }
      time = until
      for (const [id, student] of students)
        if (student.leftAt && time - student.leftAt > 120) students.delete(id)
    },
    /** Share of the time a station has been working, from 0 to 1. */
    load(id) {
      const { busy, busyTime, since } = stations[id]
      return time ? (busyTime + (busy ? time - since : 0)) / time : 0
    },
  }
}
