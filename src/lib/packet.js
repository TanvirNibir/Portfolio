// Same framing as OpenSound's PacketCodec.kt (docs/protocol-ult900n.md#framing).
const START = 0x3e
const END = 0x3c
const ESCAPE = 0x3d
const DATA = 0x0c

const PAYLOADS = {
  anc: () => [0x68, 0x17, 1, 1, 0, 1, 0x14],
  ambient: (level) => [0x68, 0x17, 1, 1, 1, 1, level],
  off: () => [0x68, 0x17, 1, 0, 1, 1, 0x14],
}

const escape = (b) => (b === START || b === END || b === ESCAPE ? [ESCAPE, b & ~0x10] : [b])

/** Returns the frame as labelled groups of wire bytes. */
export function noiseControlFrame(mode, level = 20) {
  const payload = PAYLOADS[mode](level)
  const header = [DATA, 0]
  const length = [0, 0, 0, payload.length]
  const checksum = [...header, ...length, ...payload].reduce((a, b) => a + b, 0) & 0xff
  return [
    { label: 'Start', bytes: [START] },
    { label: 'Type, sequence', bytes: header },
    { label: 'Length', bytes: length },
    { label: 'Command', bytes: payload.flatMap(escape) },
    { label: 'Checksum', bytes: escape(checksum) },
    { label: 'End', bytes: [END] },
  ]
}

export const hex = (b) => b.toString(16).padStart(2, '0')
