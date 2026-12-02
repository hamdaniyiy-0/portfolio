import { useEffect, useState } from 'react'
import { ArrowUp } from 'lucide-react'
import './BackToTop.css'

const SHOW_AFTER = 300

/**
 * Tombol "Kembali ke atas" yang melayang di kanan bawah.
 * - Muncul setelah halaman di-scroll lebih dari 300px.
 * - Fade in/out memakai CSS, jadi elemen tetap ter-mount (transisi halus).
 * - Saat tersembunyi, tombol tidak bisa difokus atau diklik.
 */
export default function BackToTop() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const syncVisibility = () => setVisible(window.scrollY > SHOW_AFTER)

    syncVisibility()
    window.addEventListener('scroll', syncVisibility, { passive: true })
    return () => window.removeEventListener('scroll', syncVisibility)
  }, [])

  const handleClick = () => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })
  }

  return (
    <button
      type="button"
      className={`back-to-top${visible ? ' is-visible' : ''}`}
      onClick={handleClick}
      aria-label="Kembali ke atas"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
    >
      <ArrowUp className="back-to-top-icon" size={22} strokeWidth={2.4} aria-hidden="true" />
    </button>
  )
}
