import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

const screens = [
  { id: 'areas', label: 'Areas', text: 'Every work area shows its chemicals, key rings and audit status.' },
  {
    id: 'checklist',
    label: 'Checklists',
    text: 'Workers tick off tasks with photo proof and report problems on the spot.',
  },
  {
    id: 'keys',
    label: 'NFC keys',
    text: 'Scan a key ring to check it out or return it. Late sets are flagged.',
  },
  { id: 'shifts', label: 'Shifts', text: 'Managers plan and repeat shifts. Overlapping ones are refused.' },
  {
    id: 'supplies',
    label: 'Supplies',
    text: 'Order by name or barcode. Low stock turns into a suggested order.',
  },
  {
    id: 'dashboard',
    label: 'Dashboard',
    text: 'Managers follow tasks, keys and stock over the last seven days.',
  },
]

const phones = [
  { os: 'android', label: 'Android', height: 1212 },
  { os: 'ios', label: 'iOS', height: 1174 },
]

export default function WeCleanDemo() {
  const [screen, setScreen] = useState(screens[0])

  return (
    <div className="weclean">
      <div className="wecleanTop">
        <div className="modes" role="group" aria-label="WeClean screen">
          {screens.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={item === screen}
              onClick={() => setScreen(item)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <p className="wecleanCaption" aria-live="polite">
          {screen.text}
        </p>
      </div>
      <div className="phones">
        {phones.map(({ os, label, height }) => (
          <figure key={os}>
            <figcaption>{label}</figcaption>
            <div className="phone">
              <AnimatePresence initial={false}>
                <motion.img
                  key={screen.id}
                  src={`/images/projects/weclean/${screen.id}-${os}.webp`}
                  width="540"
                  height={height}
                  alt={`WeClean ${screen.label} screen on ${label}`}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                />
              </AnimatePresence>
            </div>
          </figure>
        ))}
      </div>
    </div>
  )
}
