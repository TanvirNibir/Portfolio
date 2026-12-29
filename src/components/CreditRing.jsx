import { motion } from 'framer-motion'
import CountUp from './CountUp'
import { studies } from '@/data/profile'

export default function CreditRing() {
  return (
    <div className="ring">
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <defs>
          <linearGradient id="ringColour" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#7c3aed" />
            <stop offset="1" stopColor="#f0abfc" />
          </linearGradient>
        </defs>
        <circle cx="60" cy="60" r="52" className="ringTrack" />
        <motion.circle
          cx="60"
          cy="60"
          r="52"
          className="ringValue"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: studies.creditsDone / studies.creditsTotal }}
          viewport={{ once: true }}
          transition={{ duration: 1.4, ease: 'easeOut' }}
        />
      </svg>
      <p>
        <strong>
          <CountUp value={studies.creditsDone} />
        </strong>
        of {studies.creditsTotal} credits
      </p>
    </div>
  )
}
