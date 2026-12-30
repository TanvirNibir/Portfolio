import { describe, expect, it } from 'vitest'
import { pathEnd, pathX, stops, walkedAt } from '@/features/forest/scene/path'
import { plantTrees } from '@/features/forest/scene/trees'

describe('the walk', () => {
  it('starts at the name and ends at the end of the path', () => {
    expect(walkedAt(0)).toBe(0)
    expect(walkedAt(stops.length + 1)).toBe(pathEnd)
  })

  it('stands in front of each place at its step', () => {
    stops.forEach((stop, i) => expect(walkedAt(i + 1)).toBeCloseTo(stop.stand, 5))
  })

  it('never walks backwards while scrolling down', () => {
    let last = 0
    for (let step = 0; step <= stops.length + 1; step += 0.01) {
      const now = walkedAt(step)
      expect(now).toBeGreaterThanOrEqual(last)
      last = now
    }
  })
})

describe('the trees', () => {
  const trunks = plantTrees(360, [])

  it('are all planted', () => {
    expect(trunks).toHaveLength(360)
  })

  it('leave the path free', () => {
    const onPath = trunks.filter(([x, z]) => z < -12.5 && z > -pathEnd && Math.abs(x - pathX(z)) < 1.3)
    expect(onPath).toEqual([])
  })

  it('leave room around every object', () => {
    for (const stop of stops) {
      const nearest = Math.min(...trunks.map(([x, z]) => Math.hypot(x - stop.x, z - stop.z)))
      expect(nearest).toBeGreaterThan(2.5)
    }
  })
})
