import { useEffect, useRef, useState } from 'react'
import './device-tw.css'

const DRAG_THRESHOLD = 4
const DEFAULT_TILT = 8
const DEFAULT_ROTATE_Y = -12
const DEFAULT_ROTATE_X = 6

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

/**
 * device-tw — mockup HP 3D bergaya studio.
 *
 * Padanan lokal untuk komponen ReactBits Pro "Device"
 * (`@reactbits-starter/device-tw`). Registry resmi tersebut memerlukan
 * license key Pro, jadi komponen ini dibuat ulang dengan API yang sama
 * agar bisa diganti langsung bila license tersedia.
 *
 * Props:
 * - width       : lebar frame HP dalam px.
 * - frameColor  : warna dasar bodi HP.
 * - bezel       : skala ketebalan bezel.
 * - reflection  : intensitas pantulan kaca (0-1).
 * - shadow      : intensitas bayangan di bawah HP (0-1).
 * - tilt        : kekuatan efek miring saat kursor bergerak (derajat).
 * - rotateX     : kemiringan awal sumbu X (derajat).
 * - rotateY     : kemiringan awal sumbu Y (derajat).
 * - interactive : frame miring mengikuti kursor.
 * - drag        : HP bisa diputar dengan drag mouse.
 * - isScrollable: konten di dalam layar boleh di-scroll.
 * - intro       : animasi fade masuk (tidak mengunci transform).
 *
 * Catatan interaksi:
 * Drag dimulai lewat fase capture, sehingga tetap bekerja walaupun
 * konten di dalam layar memanggil `stopPropagation()` pada event pointer.
 * Gerakan di bawah 4px dianggap klik biasa; gerakan di atas 4px memutar
 * HP dan klik setelahnya diblokir agar tombol tidak tertekan tak sengaja.
 */
export default function Device({
  children,
  width = 320,
  frameColor = '#c9ced6',
  bezel = 1,
  reflection = 1,
  shadow = 1,
  float = 0,
  lift = 0,
  tilt = DEFAULT_TILT,
  rotateX,
  rotateY = DEFAULT_ROTATE_Y,
  interactive = false,
  drag = false,
  isScrollable = false,
  intro = false,
  className = '',
  ...rest
}) {
  const stageRef = useRef(null)
  const initialTiltRef = useRef({
    // Bila `rotateX` tidak diberikan, `tilt` menjadi kemiringan awal
    // supaya HP tidak tampak gepeng sejak render pertama.
    x: Number.isFinite(rotateX)
      ? rotateX
      : Number.isFinite(tilt)
        ? tilt * 0.5
        : DEFAULT_ROTATE_X,
    y: Number.isFinite(rotateY) ? rotateY : DEFAULT_ROTATE_Y,
  })
  const [currentTilt, setCurrentTilt] = useState(initialTiltRef.current)
  const tiltRef = useRef(initialTiltRef.current)
  const baseTiltRef = useRef(initialTiltRef.current)
  const dragStateRef = useRef(null)
  const cleanupDragRef = useRef(null)
  const hoverFrameRef = useRef(0)
  const [isDragging, setIsDragging] = useState(false)
  const [introDone, setIntroDone] = useState(!intro)

  // Bersihkan listener dan frame hover bila komponen dilepas saat aktif.
  useEffect(
    () => () => {
      cleanupDragRef.current?.()
      if (hoverFrameRef.current) cancelAnimationFrame(hoverFrameRef.current)
    },
    [],
  )

  const applyTilt = (next) => {
    const safe = {
      x: clamp(next.x, -48, 48),
      y: clamp(next.y, -68, 68),
    }
    tiltRef.current = safe
    setCurrentTilt(safe)
  }

  const handlePointerDownCapture = (event) => {
    if (!drag || event.pointerType !== 'mouse' || event.button !== 0) return

    if (hoverFrameRef.current) {
      cancelAnimationFrame(hoverFrameRef.current)
      hoverFrameRef.current = 0
    }

    const start = {
      x: event.clientX,
      y: event.clientY,
      base: baseTiltRef.current,
      moved: false,
    }
    dragStateRef.current = start
    setIsDragging(true)

    const handleMove = (moveEvent) => {
      if (dragStateRef.current !== start) return

      const dx = moveEvent.clientX - start.x
      const dy = moveEvent.clientY - start.y

      if (!start.moved) {
        if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return
        start.moved = true
      }

      // 0.34 derajat per piksel: cukup responsif tanpa membuat HP liar.
      applyTilt({
        x: start.base.x - dy * 0.34,
        y: start.base.y + dx * 0.34,
      })

      if (moveEvent.cancelable) moveEvent.preventDefault()
    }

    const finishDrag = () => {
      const didMove = start.moved
      cleanupDragRef.current?.()
      cleanupDragRef.current = null
      dragStateRef.current = null
      setIsDragging(false)

      if (!didMove) return

      baseTiltRef.current = tiltRef.current

      // Blokir tepat satu klik yang lahir dari gesture drag.
      const blockClick = (clickEvent) => {
        clickEvent.preventDefault()
        clickEvent.stopPropagation()
      }
      window.addEventListener('click', blockClick, true)
      window.setTimeout(() => {
        window.removeEventListener('click', blockClick, true)
      }, 350)
    }

    // Cegah drag bawaan browser (gambar/teks) yang bisa memicu
    // `pointercancel` dan menghentikan rotasi di tengah gesture.
    const blockNativeDrag = (nativeEvent) => nativeEvent.preventDefault()

    const cleanup = () => {
      window.removeEventListener('pointermove', handleMove, true)
      window.removeEventListener('pointerup', finishDrag, true)
      window.removeEventListener('pointercancel', finishDrag, true)
      window.removeEventListener('dragstart', blockNativeDrag, true)
      window.removeEventListener('selectstart', blockNativeDrag, true)
    }

    cleanupDragRef.current = cleanup
    window.addEventListener('pointermove', handleMove, true)
    window.addEventListener('pointerup', finishDrag, true)
    window.addEventListener('pointercancel', finishDrag, true)
    window.addEventListener('dragstart', blockNativeDrag, true)
    window.addEventListener('selectstart', blockNativeDrag, true)
  }

  const handlePointerMoveCapture = (event) => {
    if (!interactive || dragStateRef.current) return

    const stage = stageRef.current
    if (!stage) return

    const rect = stage.getBoundingClientRect()
    if (!rect.width || !rect.height) return

    const nx = clamp(((event.clientX - rect.left) / rect.width) * 2 - 1, -1, 1)
    const ny = clamp(((event.clientY - rect.top) / rect.height) * 2 - 1, -1, 1)
    const strength = Number.isFinite(tilt) ? tilt : DEFAULT_TILT
    const next = {
      x: baseTiltRef.current.x - ny * strength * 0.55,
      y: baseTiltRef.current.y + nx * strength * 0.7,
    }

    if (hoverFrameRef.current) cancelAnimationFrame(hoverFrameRef.current)
    hoverFrameRef.current = requestAnimationFrame(() => {
      hoverFrameRef.current = 0
      if (dragStateRef.current) return
      applyTilt(next)
    })
  }

  const handlePointerLeave = () => {
    if (!interactive || dragStateRef.current) return
    if (hoverFrameRef.current) {
      cancelAnimationFrame(hoverFrameRef.current)
      hoverFrameRef.current = 0
    }
    applyTilt(baseTiltRef.current)
  }

  const stageClassName = [
    'device-stage',
    intro && !introDone ? 'is-intro' : '',
    drag ? 'can-drag' : '',
    interactive ? 'can-hover' : '',
    isDragging ? 'is-dragging' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const stageStyle = {
    '--device-width': `${width}px`,
    '--device-bezel': bezel,
    '--device-frame-color': frameColor,
    '--device-reflection': reflection,
    '--device-shadow': shadow,
    '--device-float': float,
    '--device-lift': lift,
  }

  return (
    <div
      ref={stageRef}
      className={stageClassName}
      style={stageStyle}
      onPointerDownCapture={handlePointerDownCapture}
      onPointerMoveCapture={handlePointerMoveCapture}
      onPointerLeave={handlePointerLeave}
      onDragStartCapture={(event) => event.preventDefault()}
      onAnimationEnd={(event) => {
        if (event.animationName === 'deviceIntro') setIntroDone(true)
      }}
      {...rest}
    >
      <div className="device-aura" aria-hidden="true" />
      <div className="device-shadow" aria-hidden="true" />

      <div
        className="device-tilt"
        style={{ transform: `rotateY(${currentTilt.y}deg) rotateX(${currentTilt.x}deg)` }}
      >
        {/* Lapisan belakang memberi ketebalan bodi saat HP diputar. */}
        <div className="device-side device-side--back" aria-hidden="true" />
        <div className="device-side device-side--mid" aria-hidden="true" />

        <div className="device-body">
          <div className="device-frame">
            <span className="device-btn device-btn--power" aria-hidden="true" />
            <span className="device-btn device-btn--volume-up" aria-hidden="true" />
            <span className="device-btn device-btn--volume-down" aria-hidden="true" />

            <div className="device-screen">
              <div
                className="device-content"
                data-scrollable={isScrollable ? 'true' : 'false'}
              >
                {children}
              </div>
              <div className="device-island" aria-hidden="true" />
              <div className="device-glare" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export { Device }
