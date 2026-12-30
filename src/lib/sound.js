// Everything you hear is made here, no audio files: wind, footsteps in snow, and a chime for found keys.
let audio
let nodes
let on = false
const listeners = new Set()

function build() {
  audio = new AudioContext()
  const noise = audio.createBuffer(1, audio.sampleRate * 4, audio.sampleRate)
  const data = noise.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1

  const master = audio.createGain()
  master.gain.value = 0
  // Noise cancelling: outside sound passes this filter, which closes when it is switched on.
  const outside = audio.createBiquadFilter()
  outside.type = 'lowpass'
  outside.frequency.value = 9000
  const level = audio.createGain()
  outside.connect(level).connect(master).connect(audio.destination)

  const wind = (frequency, width, volume, pace) => {
    const source = audio.createBufferSource()
    source.buffer = noise
    source.loop = true
    const band = audio.createBiquadFilter()
    band.type = 'bandpass'
    band.frequency.value = frequency
    band.Q.value = width
    const gain = audio.createGain()
    gain.gain.value = volume
    const gust = audio.createOscillator()
    gust.frequency.value = pace
    const depth = audio.createGain()
    depth.gain.value = volume * 0.7
    const drift = audio.createGain()
    drift.gain.value = frequency * 0.35
    gust.connect(depth).connect(gain.gain)
    gust.connect(drift).connect(band.frequency)
    source.connect(band).connect(gain).connect(outside)
    source.start(0, Math.random() * 3)
    gust.start()
  }
  wind(220, 0.8, 0.32, 0.07)
  wind(560, 2.4, 0.1, 0.11)
  wind(1500, 5, 0.018, 0.17)
  nodes = { noise, master, outside, level }
}

const glide = (param, value, time = 0.6) => {
  param.cancelScheduledValues(audio.currentTime)
  param.setTargetAtTime(value, audio.currentTime, time / 3)
}

export const sound = {
  get on() {
    return on
  },
  subscribe(listener) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
  /** Browsers only allow sound after a click, so this must run in a click handler. */
  toggle() {
    if (!audio) build()
    on = !on
    if (on) audio.resume()
    glide(nodes.master.gain, on ? 0.8 : 0, 0.8)
    for (const listener of listeners) listener()
  },
  setCancelling(mode) {
    if (!audio) return
    glide(nodes.outside.frequency, mode === 'anc' ? 170 : mode === 'ambient' ? 12000 : 2600, 0.5)
    glide(nodes.level.gain, mode === 'anc' ? 0.1 : mode === 'ambient' ? 1.25 : 0.7, 0.5)
  },
  reset() {
    if (!audio) return
    glide(nodes.outside.frequency, 9000)
    glide(nodes.level.gain, 1)
  },
  /** Two soft crunches, a little different every time. */
  step() {
    if (!on) return
    const now = audio.currentTime
    for (const [delay, volume] of [
      [0, 0.5],
      [0.07 + Math.random() * 0.03, 0.3],
    ]) {
      const source = audio.createBufferSource()
      source.buffer = nodes.noise
      const band = audio.createBiquadFilter()
      band.type = 'bandpass'
      band.frequency.value = 900 + Math.random() * 1300
      band.Q.value = 0.9
      const gain = audio.createGain()
      gain.gain.setValueAtTime(0, now + delay)
      gain.gain.linearRampToValueAtTime(volume * (0.7 + Math.random() * 0.3), now + delay + 0.015)
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.17)
      source.connect(band).connect(gain).connect(nodes.outside)
      source.start(now + delay, Math.random() * 3, 0.25)
    }
  },
  chime(count) {
    if (!on) return
    const notes = [523, 587, 659, 784, 880, 1047]
    const play = count === 6 ? notes : [notes[count - 1], notes[count - 1] * 1.5]
    play.forEach((frequency, i) => {
      const start = audio.currentTime + i * 0.09
      const tone = audio.createOscillator()
      tone.type = 'triangle'
      tone.frequency.value = frequency
      const gain = audio.createGain()
      gain.gain.setValueAtTime(0, start)
      gain.gain.linearRampToValueAtTime(0.16, start + 0.01)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.1)
      tone.connect(gain).connect(nodes.master)
      tone.start(start)
      tone.stop(start + 1.2)
    })
  },
}
