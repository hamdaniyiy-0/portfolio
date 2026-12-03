import { useRef, useState } from 'react'
import './device-tw.css'

const DEFAULT_TILT = { x: -12, y: 3 }
const DRAG_THRESHOLD = 4

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

/**
 * device-tw — mockup HP 3D bergaya studio.
 *
 * Padanan lokal untuk komponen ReactBits Pro "Device" (registry
 * `@reactbits-starter/device-tw`). API sengaja dibuat sama agar bisa
 * diganti langsung dengan versi resmi bila license key tersedia.
 *
 * Props:
 * - width        : lebar frame HP dalam px.
 * - finish       : 'titanium' | 'graphite' | 'gold'.
 * - bezel        : skala ketebalan bezel.
 * - reflection   : intensitas pantulan kaca (0-1).
 * - intro        : animasi masuk.
 * - isScrollable : konten di dalam layar bisa di-scroll.
 * - interactive  : frame miring mengikuti kursor.
 * - drag         : HP bisa diputar dengan drag mouse.
 *
 * Konten di dalam layar tetap bisa diklik dan di-scroll. Drag memakai
 * pointer mouse dan tidak memanggil preventDefault, sehingga klik pada
 * tombol/link tetap berfungsi selama pointer tidak bergerak melewati
 * ambang drag.
 */
export default function Device({
  children,
  width = 320,
  finish = 'titanium',
  bezel = 1,
  reflection = 1,
  intro = true,
  isScrollable = false,
  interactive = false,
  drag = false,
  className = '',
  ...rest
}) {
  const stageRef = useRef(null)
  const tiltRef = useRef(DEFAULT_TILT)
  const baseTiltRef = useRef(DEFAULT_TILT)
  const didDragRef = useRef(false)
  const [tilt, setTilt] = useState(DEFAULT_TILT)
  const [isDragging, setIsDragging] = useState(false)

  const applyTilt = (next) => {
    tiltRef.current = next
    setTilt(next)
  }

  const handlePointerMove = (event) => {
    if (!interactive || isDragging || event.pointerType !== 'mouse') return
    const rect = stageRef.current?.getBoundingClientRect()
    if (!rect) return
    const px = (event.clientX - rect.left) / rect.width - 0.5
    const py = (event.clientY - rect.top) / rect.height - 0.5
    const base = baseTiltRef.current
    applyTilt({
      x: clamp(base.x - py * 7, -38, 38),
      y: clamp(base.y + px * 9, -48, 48),
    })
  }

  const handlePointerLeave = () => {
    if (isDragging) return
    applyTilt(baseTiltRef.current)
  }

  const handlePointerDown = (event) => {
    if (!drag || event.pointerType !== 'mouse' || event.button !== 0) return

    const start = {
      x: event.clientX,
      y: event.clientY,
      tiltX: tiltRef.current.x,
      tiltY: tiltRef.current.y,
    }

    didDragRef.current = false
    setIsDragging(true)

    /* Listener dipasang langsung (bukan lewat useEffect) supaya drag
       tetap mulus bahkan ketika mouse bergerak sangat cepat. */
    const handleMove = (moveEvent) => {
      const dx = moveEvent.clientX - start.x
      const dy = moveEvent.clientY - start.y

      if (!didDragRef.current && Math.hypot(dx, dy) > DRAG_THRESHOLD) {
        didDragRef.current = true
      }

      applyTilt({
        x: clamp(start.tiltX - dy * 0.22, -32, 32),
        y: clamp(start.tiltY + dx * 0.28, -42, 42),
      })
    }

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerup', handleUp)
      window.removeEventListener('pointercancel', handleUp)
      baseTiltRef.current = tiltRef.current
      setIsDragging(false)

      // Biarkan click event (jika ada) diproses dulu, baru reset.
      if (didDragRef.current) {
        window.setTimeout(() => {
          didDragRef.current = false
        }, 0)
      }
    }

    window.addEventListener('pointermove', handleMove)
    window.addEventListener('pointerup', handleUp)
    window.addEventListener('pointercancel', handleUp)
  }

  /* Setelah drag, jangan teruskan click ke tombol/link di dalam layar. */
  const handleClickCapture = (event) => {
    if (!didDragRef.current) return
    event.preventDefault()
    event.stopPropagation()
  }

  const stageClassName = [
    'device-stage',
    intro ? 'is-intro' : '',
    drag ? 'can-drag' : '',
    isDragging ? 'is-dragging' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div
      ref={stageRef}
      className={stageClassName}
      style={{
        '--device-width': `${width}px`,
        '--device-bezel': bezel,
        '--device-reflection': reflection,
      }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerDown={handlePointerDown}
      onDragStartCapture={(event) => {
        if (drag) event.preventDefault()
      }}
      onClickCapture={handleClickCapture}
      {...rest}
    >
      <span className="device-aura" aria-hidden="true" />

      <div
        className="device-tilt"
        style={{ transform: `rotateY(${tilt.x}deg) rotateX(${tilt.y}deg)` }}
      >
        <div className="device-frame" data-finish={finish}>
          <span className="device-key device-key--silent" aria-hidden="true" />
          <span className="device-key device-key--volume-up" aria-hidden="true" />
          <span className="device-key device-key--volume-down" aria-hidden="true" />
          <span className="device-key device-key--power" aria-hidden="true" />

          <div className="device-screen">
            <div
              className={`device-content${isScrollable ? ' is-scrollable hide-scrollbar' : ''}`}
              tabIndex={isScrollable ? 0 : undefined}
              role={isScrollable ? 'region' : undefined}
              aria-label={isScrollable ? 'Konten website di dalam layar HP' : undefined}
            >
              {children}
            </div>

            <span className="device-island" aria-hidden="true">
              <span className="device-camera" />
            </span>

            <span className="device-reflection" aria-hidden="true" />
            <span className="device-home-indicator" aria-hidden="true" />
          </div>
        </div>
      </div>
    </div>
  )
}
