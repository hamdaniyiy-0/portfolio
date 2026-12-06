import { useRef, useState } from 'react'
import { ArrowUpRight, CodeXml, Mail, MapPin, Menu, Sparkles, X } from 'lucide-react'
import { profile, projects, stats, techStack, socials } from '../data/portfolio'
import './MobileSiteContent.css'

const FEATURED = projects.slice(-3)

/**
 * Versi ringkas website utama untuk ditampilkan di dalam layar HP 3D.
 * Kontennya memakai data yang sama dengan section Portfolio/About.
 */
export default function MobileSiteContent() {
  const heroRef = useRef(null)
  const projectsRef = useRef(null)
  const contactRef = useRef(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const email = profile.email.replace(/\s+/g, '')

  const scrollTo = (ref) => {
    setMenuOpen(false)
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="phone-site">
      <header className="phone-site-header">
        <span className="phone-site-brand">
          <CodeXml size={14} aria-hidden="true" />
          Hamdani.dev
        </span>

        <span className="phone-site-header-right">
          <span className="phone-site-status">
            <span aria-hidden="true" />
            online
          </span>
          <button
            type="button"
            className="phone-menu-btn"
            aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={13} aria-hidden="true" /> : <Menu size={13} aria-hidden="true" />}
          </button>
        </span>

        {menuOpen && (
          <nav className="phone-menu" aria-label="Menu mini website">
            <button type="button" onClick={() => scrollTo(heroRef)}>
              Home
              <span>01</span>
            </button>
            <button type="button" onClick={() => scrollTo(projectsRef)}>
              Projects
              <span>02</span>
            </button>
            <button type="button" onClick={() => scrollTo(contactRef)}>
              Contact
              <span>03</span>
            </button>
          </nav>
        )}
      </header>

      <section className="phone-hero" ref={heroRef}>
        <span className="phone-eyebrow">Welcome to</span>
        <h1 className="phone-title">
          My <span>Portfolio</span>
        </h1>
        <p className="phone-role">{profile.role}</p>
        <p className="phone-bio">{profile.bio}</p>

        <div className="phone-hero-actions">
          <button
            type="button"
            className="phone-btn phone-btn--primary"
            onClick={() => scrollTo(projectsRef)}
          >
            Lihat Projek
            <ArrowUpRight size={13} aria-hidden="true" />
          </button>
          <a className="phone-btn phone-btn--ghost" href={`mailto:${email}`}>
            <Mail size={13} aria-hidden="true" />
            Kontak
          </a>
        </div>

        <figure className="phone-preview">
          <img
            src="/images/projects/portfolio.webp"
            alt="Pratinjau website portfolio Hamdani"
            loading="lazy"
            decoding="async"
          />
          <figcaption>
            <Sparkles size={11} aria-hidden="true" />
            Portfolio v2.0
          </figcaption>
        </figure>
      </section>

      <section className="phone-stats" aria-label="Statistik portfolio">
        {stats.map((item) => {
          const Icon = item.icon
          return (
            <div className="phone-stat" key={item.label}>
              <Icon size={15} aria-hidden="true" />
              <strong>{item.label === 'Projects' ? projects.length : item.value}</strong>
              <span>{item.label}</span>
            </div>
          )
        })}
      </section>

      <section className="phone-block" aria-labelledby="phone-stack-heading">
        <div className="phone-block-head">
          <h2 id="phone-stack-heading">Tech Stack</h2>
          <span>Tools harian</span>
        </div>
        <div className="phone-chips">
          {techStack.slice(0, 8).map((tool) => (
            <span className="phone-chip" key={tool.name}>
              {tool.name}
            </span>
          ))}
        </div>
      </section>

      <section className="phone-block phone-work" ref={projectsRef} aria-labelledby="phone-work-heading">
        <div className="phone-block-head">
          <h2 id="phone-work-heading">Selected Work</h2>
          <span>{FEATURED.length} proyek</span>
        </div>

        <div className="phone-work-list">
          {FEATURED.map((project) => (
            <article className="phone-project" key={project.title}>
              <div className="phone-project-media">
                <img
                  src={project.image}
                  alt={`Tampilan ${project.title}`}
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="phone-project-copy">
                <span>{project.category}</span>
                <h3>{project.title}</h3>
                <p>{project.description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section
        className="phone-block phone-contact"
        ref={contactRef}
        aria-labelledby="phone-contact-heading"
      >
        <h2 id="phone-contact-heading">Let&apos;s build something.</h2>
        <p>Terbuka untuk kolaborasi, proyek jaringan, dan desain media informasi.</p>

        <a className="phone-contact-link" href={`mailto:${email}`}>
          <Mail size={14} aria-hidden="true" />
          <span>{email}</span>
        </a>
        <span className="phone-contact-link">
          <MapPin size={14} aria-hidden="true" />
          <span>{profile.location}</span>
        </span>

        <div className="phone-socials">
          {socials.map((social) => {
            const Icon = social.icon
            return (
              <a
                key={social.name}
                href={social.link}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.name}
                title={social.name}
              >
                <Icon className="phone-social-icon" />
              </a>
            )
          })}
        </div>
      </section>

      <footer className="phone-footer">
        <span>© 2026 {profile.shortName}</span>
        <span>Built with React</span>
      </footer>
    </div>
  )
}
