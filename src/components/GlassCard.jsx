/** Glass panel whose border and surface light up around the cursor. */
export default function GlassCard({ as: Tag = 'div', className = '', children, ...props }) {
  const track = (e) => {
    const box = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--x', `${e.clientX - box.left}px`)
    e.currentTarget.style.setProperty('--y', `${e.clientY - box.top}px`)
  }

  return (
    <Tag className={`glass ${className}`} onPointerMove={track} {...props}>
      {children}
    </Tag>
  )
}
