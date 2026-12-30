import { useState } from 'react'
import { hex, noiseControlFrame } from '@/lib/packet'

const modes = [
  { id: 'anc', label: 'Noise cancelling' },
  { id: 'ambient', label: 'Ambient sound' },
  { id: 'off', label: 'Off' },
]

export default function PacketDemo({ onMode }) {
  const [mode, setMode] = useState('anc')
  const [level, setLevel] = useState(12)
  const pick = (id) => {
    setMode(id)
    onMode(id)
  }
  const frame = noiseControlFrame(mode, level)

  return (
    <div className="packet">
      <p className="packetIntro">Pick a mode to see the bytes OpenSound sends to the headphones.</p>
      <div className="modes" role="group" aria-label="Noise control mode">
        {modes.map(({ id, label }) => (
          <button key={id} type="button" aria-pressed={mode === id} onClick={() => pick(id)}>
            {label}
          </button>
        ))}
      </div>
      <label className="packetLevel" data-off={mode !== 'ambient' || undefined}>
        <span>Ambient level {level}</span>
        <input
          type="range"
          min="1"
          max="20"
          value={level}
          disabled={mode !== 'ambient'}
          onChange={(e) => setLevel(Number(e.target.value))}
        />
      </label>
      <dl className="frame">
        {frame.map(({ label, bytes }) => (
          <div key={label} className="frameGroup" data-command={label === 'Command' || undefined}>
            <dd>
              {bytes.map((b, i) => (
                <span key={`${i}-${b}`}>{hex(b)}</span>
              ))}
            </dd>
            <dt>{label}</dt>
          </div>
        ))}
      </dl>
    </div>
  )
}
