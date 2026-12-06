import { useEffect, useRef, useState } from 'react'
import './GhostType.css'

/**
 * GhostType — headline yang "menulis sendiri" dengan completion ala AI.
 * API props dibuat sama dengan komponen ReactBits Ghost Type:
 *   text, completions, as, className, accentColor, textColor, startOnView
 *
 * Perilaku:
 * - `text` diketik sekali dengan warna `accentColor` (mis. biru).
 * - `completions` diketik satu per satu sebagai "ghost text" (putih transparan),
 *   lalu menjadi solid, ditahan sebentar, dihapus, lanjut ke berikutnya.
 * - `startOnView: false` → mulai langsung saat mount (dipakai di Hero).
 * - Menghormati `prefers-reduced-motion`: langsung tampil statis.
 */
export default function GhostType({
  text = '',
  completions = [],
  as: Tag = 'span',
  className = '',
  accentColor = '#3B82F6',
  textColor,
  startOnView = true,
  typeSpeed = 55,
  deleteSpeed = 26,
  holdDuration = 1800,
  startDelay = 250,
  loop = true,
  ...rest
}) {
  const rootRef = useRef(null)
  const [started, setStarted] = useState(!startOnView)
  const [base, setBase] = useState('')
  const [completion, setCompletion] = useState('')
  const [accepted, setAccepted] = useState(false)

  // Array literal di JSX berubah identitas tiap render; simpan versi stabil.
  const completionsRef = useRef(completions)
  completionsRef.current = completions
  const completionsKey = completions.join('\u0000')

  // Mulai saat masuk viewport bila startOnView = true.
  useEffect(() => {
    if (!startOnView) {
      setStarted(true)
      return undefined
    }
    const el = rootRef.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setStarted(true)
      return undefined
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setStarted(true)
          io.disconnect()
        }
      },
      { threshold: 0.2 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [startOnView])

  useEffect(() => {
    if (!started) return undefined

    const list = completionsRef.current
    const reduce =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reduce) {
      setBase(text)
      setCompletion(list[0] ?? '')
      setAccepted(true)
      return undefined
    }

    let cancelled = false
    const timers = new Set()

    const sleep = (ms) =>
      new Promise((resolve) => {
        const id = setTimeout(() => {
          timers.delete(id)
          resolve()
        }, ms)
        timers.add(id)
      })

    const typeText = async (str, setter, speed) => {
      for (let i = 1; i <= str.length; i += 1) {
        if (cancelled) return
        setter(str.slice(0, i))
        await sleep(speed)
      }
    }

    const erase = async (str, setter, speed) => {
      for (let i = str.length - 1; i >= 0; i -= 1) {
        if (cancelled) return
        setter(str.slice(0, i))
        await sleep(speed)
      }
    }

    ;(async () => {
      setBase('')
      setCompletion('')
      setAccepted(false)
      await sleep(startDelay)
      await typeText(text, setBase, typeSpeed)
      if (cancelled) return
      await sleep(250)
      if (!list.length) return

      let index = 0
      while (!cancelled) {
        const next = list[index % list.length]
        setAccepted(false)
        setCompletion('')
        await typeText(next, setCompletion, typeSpeed)
        if (cancelled) return
        await sleep(holdDuration * 0.5)
        setAccepted(true)
        await sleep(holdDuration)
        setAccepted(false)
        await erase(next, setCompletion, deleteSpeed)
        index += 1
        if (!loop && index >= list.length) break
      }
    })()

    return () => {
      cancelled = true
      timers.forEach((id) => clearTimeout(id))
      timers.clear()
    }
  }, [started, text, completionsKey, typeSpeed, deleteSpeed, holdDuration, startDelay, loop])

  return (
    <Tag
      ref={rootRef}
      className={`ghost-type ${className}`.trim()}
      aria-label={`${text}${completions[0] ?? ''}`}
      {...rest}
    >
      <span className="ghost-type__base" style={{ color: accentColor }} aria-hidden="true">
        {base}
      </span>
      <span
        className="ghost-type__completion"
        style={{ color: accepted ? textColor || undefined : 'rgba(255,255,255,0.45)' }}
        aria-hidden="true"
      >
        {completion}
      </span>
      <span
        className="ghost-type__cursor"
        style={{ backgroundColor: accentColor }}
        aria-hidden="true"
      />
    </Tag>
  )
}
