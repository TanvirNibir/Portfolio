import { describe, expect, it } from 'vitest'
import { createCafeteria, defaults } from '@/features/projects/cafeteria/simulation'

const HOUR = 3600
const run = (settings, seconds = HOUR) => {
  const cafeteria = createCafeteria({ ...defaults, ...settings })
  for (let t = 0; t < seconds; t += 5) cafeteria.advance(5)
  return cafeteria
}
const waiting = ({ stations }) => Object.values(stations).reduce((sum, { queue }) => sum + queue.length, 0)

describe('cafeteria simulation', () => {
  it('keeps time', () => {
    expect(run({}, 600).time).toBe(600)
  })

  it('serves about as many students as arrive when it is quiet', () => {
    const { stats } = run({ arrivals: 100 }, 4 * HOUR)
    expect(stats.served).toBeGreaterThan(320)
    expect(stats.served).toBeLessThan(480)
    expect(stats.turnedAway).toBe(0)
  })

  it('never lets a queue grow past the limit at a meal station', () => {
    const cafeteria = createCafeteria({ ...defaults, arrivals: 480, capacity: 4 })
    for (let t = 0; t < HOUR; t += 5) {
      cafeteria.advance(5)
      for (const id of ['grill', 'vegan', 'normal']) {
        expect(cafeteria.stations[id].queue.length).toBeLessThanOrEqual(4)
      }
    }
    expect(cafeteria.stats.turnedAway).toBeGreaterThan(0)
  })

  it('loses nobody: everyone who came in was served or is still waiting', () => {
    const cafeteria = createCafeteria({ ...defaults, arrivals: 300 })
    const seen = new Set()
    for (let t = 0; t < HOUR; t += 5) {
      cafeteria.advance(5)
      for (const id of cafeteria.students.keys()) seen.add(id)
    }
    expect(cafeteria.stats.served + waiting(cafeteria)).toBe(seen.size)
  })

  it('sends nobody to self-service or coffee when they are closed', () => {
    const { stations } = run({ selfService: false, coffeeBar: false })
    expect(stations.self.busyTime).toBe(0)
    expect(stations.coffee.busyTime).toBe(0)
    expect(stations.cashier1.busyTime + stations.cashier2.busyTime).toBeGreaterThan(0)
  })

  it('keeps slower stations busier', () => {
    const { load } = run({ grill: 90, vegan: 10 }, 3 * HOUR)
    expect(load('grill')).toBeGreaterThan(load('vegan'))
    expect(load('grill')).toBeLessThanOrEqual(1)
  })
})
