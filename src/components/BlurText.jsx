import { Fragment, memo, useEffect, useMemo, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion } from 'framer-motion'
import './BlurText.css'

/* Hint kompositor: tidak mengubah nilai animasi, hanya memberi tahu browser
   bahwa filter/opacity/transform akan berubah. */
const COMPOSITOR_STYLE = {
  willChange: 'filter, opacity, transform',
  transform: 'translateZ(0)',
  backfaceVisibility: 'hidden',
}

/**
 * BlurText — animasi teks blur + fade berbasis Framer Motion.
 *
 * Props utama:
 * - text          : teks yang dianimasikan.
 * - animateBy     : 'words' | 'lines' (default 'words').
 * - direction     : 'top' | 'bottom' (default 'top').
 * - staggerFrom   : 'start' | 'last' | 'center'.
 * - trigger       : 'mount' (langsung) | 'view' (saat masuk viewport).
 * - active        : tunda animasi sampai bernilai true (mis. setelah loader).
 * - delay         : jeda awal dalam milidetik.
 * - stepDuration  : durasi animasi tiap kata/baris (detik).
 * - stagger       : jarak antar kata/baris (detik).
 * - blur          : besar blur awal (px).
 * - distance      : jarak geser awal (px).
 * - onAnimationComplete : dipanggil sekali setelah semua bagian selesai.
 */
function BlurText({
  text = '',
  effect = 'blur',
  animateBy = 'words',
  direction = 'top',
  staggerFrom = 'start',
  trigger = 'mount',
  active = true,
  delay = 200,
  stepDuration = 0.35,
  stagger = 0.06,
  blur = 10,
  distance = 50,
  className = '',
  style,
  as: Tag = 'span',
  onAnimationComplete,
  ...rest
}) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, amount: 0.2 })
  const reduceMotion = useReducedMotion()
  const [started, setStarted] = useState(false)
  const completedRef = useRef(0)
  const finishedRef = useRef(false)

  /* Mulai saat mount, saat elemen masuk viewport, atau setelah `active`. */
  useEffect(() => {
    if (!active) {
      setStarted(false)
      return
    }
    if (trigger !== 'view') {
      setStarted(true)
      return
    }
    if (isInView) setStarted(true)
  }, [active, trigger, isInView])

  const parts = useMemo(() => {
    if (!text) return []
    if (animateBy === 'lines') return text.split('\n')
    return text.split(' ')
  }, [text, animateBy])

  /* Reset penghitung saat teks berubah. */
  useEffect(() => {
    completedRef.current = 0
    finishedRef.current = false
  }, [text, animateBy])

  /* Untuk pengguna yang memilih reduced-motion: langsung selesai. */
  useEffect(() => {
    if (!reduceMotion || !started || finishedRef.current) return
    finishedRef.current = true
    onAnimationComplete?.()
  }, [reduceMotion, started, onAnimationComplete])

  const handlePartComplete = () => {
    if (reduceMotion) return
    completedRef.current += 1
    if (!finishedRef.current && completedRef.current >= parts.length) {
      finishedRef.current = true
      onAnimationComplete?.()
    }
  }

  const orderOf = (index) => {
    const last = parts.length - 1
    if (staggerFrom === 'last') return last - index
    if (staggerFrom === 'center') return Math.abs(index - last / 2)
    return index
  }

  const hidden = {
    opacity: 0,
    filter: `blur(${blur}px)`,
    y: direction === 'top' ? -distance : distance,
  }
  const visible = { opacity: 1, filter: 'blur(0px)', y: 0 }
  const show = started || reduceMotion

  const motionProps = (index) => ({
    initial: reduceMotion ? false : hidden,
    animate: show ? visible : hidden,
    layout: false,
    transition: reduceMotion
      ? { duration: 0 }
      : {
          type: 'tween',
          delay: delay / 1000 + orderOf(index) * stagger,
          duration: stepDuration,
          ease: [0.22, 1, 0.36, 1],
        },
    onAnimationComplete: handlePartComplete,
  })

  return (
    <Tag ref={ref} className={className} style={style} {...rest}>
      {parts.map((part, index) => {
        if (animateBy === 'lines') {
          return (
            <motion.span
              key={`${part}-${index}`}
              className="blur-text-line"
              style={COMPOSITOR_STYLE}
              {...motionProps(index)}
            >
              {part || '\u00A0'}
            </motion.span>
          )
        }

        return (
          <Fragment key={`${part}-${index}`}>
            <motion.span
              className="blur-text-word"
              style={COMPOSITOR_STYLE}
              {...motionProps(index)}
            >
              {part}
            </motion.span>
            {index < parts.length - 1 ? ' ' : null}
          </Fragment>
        )
      })}
    </Tag>
  )
}

export default memo(BlurText)
