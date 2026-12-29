/** Rows of a label and what belongs to it, separated by thin lines. */
export default function Facts({ rows }) {
  return (
    <dl className="facts">
      {rows.map(({ label, items }) => (
        <div key={label}>
          <dt>{label}</dt>
          {items.map((item) => (
            <dd key={item}>{item}</dd>
          ))}
        </div>
      ))}
    </dl>
  )
}
