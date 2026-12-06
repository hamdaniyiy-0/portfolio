import { lazy, Suspense, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Send } from 'lucide-react'
import { profile, socials } from '../data/portfolio'
import BlurText from './BlurText'
import GhostType from './GhostType'
import StarBorder from './StarBorder'
import './Hero.css'

// Komponen 3D dimuat terpisah agar beban awal ringan
const LanyardBadge = lazy(() => import('./LanyardBadge'))

/**
 * Hero (`#Home`) — identik struktur referensi:
 * lanyard (absolute inset0 z4, di atas teks tapi pointer-events none)
 * lalu grid 1.12fr/.88fr: judul dua baris, typewriter, deskripsi,
 * tombol aksi, dan baris "Find me" + ikon sosial.
 */
export default function Hero({ ready = true }) {
  const [isMobile, setIsMobile] = useState(false)
  const [descriptionDone, setDescriptionDone] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const sync = () => setIsMobile(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  return (
    <section className="hero-root-section" id="Home">
      {/* Lanyard 3D — dipertahankan dari proyek lama (React Bits + three.js) */}
      {ready && (
        <div className={`lanyard-card-container${isMobile ? ' is-mobile' : ''}`}>
          <Suspense fallback={<span className="lanyard-pending" aria-hidden="true" />}>
            <LanyardBadge />
          </Suspense>
        </div>
      )}

      <div className="hero-container-inner">
        <div className="hero-text-col">
          <div className="hero-heading-group w-full max-w-2xl">
            <div className="hero-ghost-frame relative min-h-[160px] md:min-h-[200px] flex items-center w-full">
              {/* Sizer invisible: string terpanjang dengan font identik.
                  Menentukan tinggi frame agar tombol tidak bergeser saat
                  GhostType mengetik/menghapus completion. */}
              <h1
                className="hero-ghost-sizer text-5xl md:text-7xl font-bold mb-4 w-full"
                aria-hidden="true"
              >
                Welcome to XII Teknik Komputer dan Jaringan
              </h1>
              <div className="hero-ghost-stage">
                <GhostType
                  text={"Welcome to"}
                  completions={[
                    " My Portofolio",
                    " Hamdani firmansyah.",
                    " XII Teknik Komputer dan Jaringan",
                  ]}
                  as="h1"
                  className="text-5xl md:text-7xl font-bold text-white mb-4"
                  accentColor="#3B82F6"
                  startOnView={false}
                />
              </div>
            </div>
          </div>

          <BlurText
            as="p"
            active={ready}
            text="Network & Infrastructure"
            effect="blur"
            animateBy="words"
            direction="top"
            staggerFrom="start"
            delay={720}
            stepDuration={0.4}
            stagger={0.05}
            blur={8}
            distance={32}
            className="hero-blur-subtitle"
          />

          <BlurText
            as="p"
            active={ready}
            text={profile.bio}
            effect="blur"
            animateBy="words"
            direction="top"
            staggerFrom="start"
            delay={980}
            stepDuration={0.5}
            stagger={0.035}
            blur={8}
            distance={28}
            className="hero-description-copy hero-blur-description"
            onAnimationComplete={() => setDescriptionDone(true)}
          />

          <motion.div
            className="hero-action-row hero-actions-wrapper"
            layout={false}
            initial={{ opacity: 0, y: 24 }}
            animate={descriptionDone ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
            transition={{ type: 'tween', duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            style={{
              pointerEvents: descriptionDone ? 'auto' : 'none',
              willChange: 'opacity, transform',
              backfaceVisibility: 'hidden',
            }}
          >
            <StarBorder
              as="a"
              href="#Portofolio"
              className="hero-star-btn hero-btn-content"
              color="#d4e1ff"
              trailColor="#ffffff"
              duration={4}
              direction="clockwise"
              stars={1}
              trailLength={0.25}
              thickness={1}
              radius={99}
              glow={0.8}
              hover="lap"
              sparkle={false}
              clickPulse
              theme="dark"
              backgroundColor="transparent"
            >
              <span>Lihat Projek</span>
              <ArrowRight size={16} aria-hidden="true" />
            </StarBorder>
            <StarBorder
              as="a"
              href="#Contact"
              className="hero-star-btn hero-star-btn--contact hero-btn-content"
              color="#52525b"
              trailColor="#ffffff"
              duration={5}
              direction="clockwise"
              stars={1}
              trailLength={0.5}
              thickness={1}
              radius={99}
              glow={1}
              hover="lap"
              sparkle={false}
              clickPulse
              theme="dark"
              backgroundColor="transparent"
            >
              <span>Hubungi Saya</span>
              <Send size={15} aria-hidden="true" />
            </StarBorder>
          </motion.div>

          <div className="hero-find-me-wrap">
            <span className="hero-find-me-label">Find me</span>
            <div className="hero-social-buttons">
              {socials.map((s) => {
                const Icon = s.icon
                return (
                  <a
                    key={s.name}
                    href={s.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hero-social-icon-btn"
                    aria-label={s.name}
                    title={s.name}
                  >
                    <Icon className="hero-social-svg" />
                  </a>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
