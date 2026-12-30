import { describe, expect, it } from 'vitest'
import { hex, noiseControlFrame } from '@/features/projects/opensound/packet'

const wire = (frame) =>
  frame
    .flatMap(({ bytes }) => bytes)
    .map(hex)
    .join(' ')

describe('noise control packets', () => {
  // Payloads as captured from Sony's own app, see docs/protocol-ult900n.md in the OpenSound repository.
  it.each([
    ['anc', 20, '68 17 01 01 00 01 14'],
    ['ambient', 20, '68 17 01 01 01 01 14'],
    ['off', 20, '68 17 01 00 01 01 14'],
  ])('sends the captured command for %s', (mode, level, command) => {
    const group = noiseControlFrame(mode, level).find(({ label }) => label === 'Command')
    expect(group.bytes.map(hex).join(' ')).toBe(command)
  })

  it('wraps the command in a complete frame', () => {
    expect(wire(noiseControlFrame('anc'))).toBe('3e 0c 00 00 00 00 07 68 17 01 01 00 01 14 a9 3c')
  })

  it('sums every byte between the start and the checksum', () => {
    for (let level = 1; level <= 20; level++) {
      const frame = noiseControlFrame('ambient', level)
      const body = frame.slice(1, 4).flatMap(({ bytes }) => bytes)
      const checksum = frame.find(({ label }) => label === 'Checksum').bytes
      expect(checksum).toEqual([body.reduce((sum, byte) => sum + byte, 0) & 0xff])
    }
  })
})
