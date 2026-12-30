import Reveal from '@/components/Reveal'

/** Short pieces of text with a title, in columns. */
export default function Stories({ items }) {
  return (
    <div className="decisionGrid">
      {items.map(({ title, text }, i) => (
        <Reveal key={title} delay={(i % 2) * 0.08}>
          <div className="decision">
            <h3>{title}</h3>
            <p>{text}</p>
          </div>
        </Reveal>
      ))}
    </div>
  )
}
