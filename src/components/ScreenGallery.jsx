import { useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { Maximize2, X } from 'lucide-react'

const src = (file) => `/images/projects/${file}`

function Media({ screen, still }) {
  if (!screen.video) {
    return (
      <img
        src={src(screen.image)}
        width={screen.width}
        height={screen.height}
        alt={screen.alt}
        loading="lazy"
      />
    )
  }
  return (
    <video
      src={src(screen.video)}
      poster={src(screen.image)}
      width={screen.width}
      height={screen.height}
      aria-label={screen.alt}
      autoPlay={!still}
      controls={still}
      loop
      muted
      playsInline
    />
  )
}

/** Real screens of a project: pick one with the tabs, click it to enlarge. */
export default function ScreenGallery({ screens, name }) {
  const [screen, setScreen] = useState(screens[0])
  const [enlarged, setEnlarged] = useState(false)
  const dialog = useRef(null)
  const still = useReducedMotion()

  const open = () => {
    setEnlarged(true)
    dialog.current.showModal()
  }

  return (
    <div className="gallery">
      {screens.length > 1 && (
        <div className="modes" role="group" aria-label={`${name} screen`}>
          {screens.map((item) => (
            <button key={item.label} type="button" aria-pressed={item === screen} onClick={() => setScreen(item)}>
              {item.label}
            </button>
          ))}
        </div>
      )}
      <button type="button" className="browserFrame" onClick={open} aria-label={`Enlarge: ${screen.alt}`}>
        <Media key={screen.label} screen={screen} still={still} />
        <Maximize2 className="enlargeIcon" size={18} aria-hidden="true" />
      </button>
      <p className="galleryCaption" aria-live="polite">
        {screen.text}
      </p>
      <dialog
        ref={dialog}
        className="lightbox"
        aria-label={screen.alt}
        onClose={() => setEnlarged(false)}
        onClick={() => dialog.current.close()}
      >
        <button type="button" className="lightboxClose" aria-label="Close">
          <X size={22} />
        </button>
        {enlarged && <Media screen={screen} still={still} />}
      </dialog>
    </div>
  )
}
