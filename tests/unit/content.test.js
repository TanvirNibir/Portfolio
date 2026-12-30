import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { journey } from '@/content/journey'
import { pages } from '@/content/pages'
import { profile, studies } from '@/content/profile'
import { projects } from '@/content/projects'
import { skillGroups } from '@/content/skills'
import { stops } from '@/features/forest/scene/path'

const ids = projects.map(({ id }) => id)
const inPublic = (path) => existsSync(new URL(`../../public${path}`, import.meta.url))

describe('projects', () => {
  it('have unique ids', () => {
    expect(new Set(ids).size).toBe(ids.length)
  })

  it.each(projects)('$name is complete', (project) => {
    for (const key of ['name', 'year', 'line', 'summary', 'detail', 'coverAlt'])
      expect(project[key], key).toBeTruthy()
    expect(project.points.length).toBeGreaterThan(0)
    expect(project.tech.length).toBeGreaterThan(0)
    expect(project.code).toMatch(/^https:\/\/github\.com\//)
  })

  it.each(projects)('$name has all its pictures', ({ id, cover, screens = [] }) => {
    expect(inPublic(`/images/covers/${cover}`)).toBe(true)
    expect(inPublic(`/images/covers/small/${cover}`)).toBe(true)
    expect(inPublic(`/images/covers/preview/${id}.jpg`)).toBe(true)
    for (const { image, video, alt } of screens) {
      expect(alt).toBeTruthy()
      for (const file of [image, video].filter(Boolean))
        expect(inPublic(`/images/projects/${file}`), file).toBe(true)
    }
  })

  it.each(projects)('$name has a place in the forest, a model and page details', ({ id }) => {
    expect(stops.map((stop) => stop.id)).toContain(id)
    expect(inPublic(`/models/${id}.glb`)).toBe(true)
    expect(pages[`/projects/${id}`]).toBeDefined()
  })
})

describe('models', () => {
  it.each(ids)('%s only shows screens that exist', (id) => {
    const model = readFileSync(new URL(`../../public/models/${id}.glb`, import.meta.url))
    const { materials } = JSON.parse(model.subarray(20, 20 + model.readUInt32LE(12)).toString())
    for (const { name } of materials) {
      const [, file] = name.split('screen:')
      if (file) expect(inPublic(`/images/projects/${file}`), file).toBe(true)
    }
  })
})

describe('links between content', () => {
  it('skills name real projects', () => {
    for (const skill of skillGroups.flatMap((group) => group.skills)) {
      expect(skill.in.length, skill.name).toBeGreaterThan(0)
      for (const id of skill.in) expect(ids).toContain(id)
    }
  })

  it('the timeline names real projects', () => {
    for (const { project } of journey) if (project) expect(ids).toContain(project)
  })

  it('page previews exist', () => {
    for (const { title, description, image = '/preview.jpg' } of Object.values(pages)) {
      expect(title).toBeTruthy()
      expect(description).toBeTruthy()
      expect(inPublic(image), image).toBe(true)
    }
  })

  it('the CV exists and the studies add up', () => {
    expect(inPublic(profile.cv)).toBe(true)
    expect(studies.creditsDone).toBeLessThanOrEqual(studies.creditsTotal)
  })
})
