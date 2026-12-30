import { useSyncExternalStore } from 'react'
import { Volume2, VolumeX } from 'lucide-react'
import { sound } from '@/lib/sound'

export default function SoundToggle() {
  const on = useSyncExternalStore(sound.subscribe, () => sound.on)

  return (
    <button
      type="button"
      className="soundToggle"
      aria-pressed={on}
      aria-label="Sound"
      onClick={() => sound.toggle()}
    >
      {on ? <Volume2 size={20} /> : <VolumeX size={20} />}
      <span>{on ? 'Sound on' : 'Sound off'}</span>
    </button>
  )
}
