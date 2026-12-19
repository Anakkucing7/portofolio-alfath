import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import prpdnPreview from '../assets/previews/prpdn.webp'
import homecarePreview from '../assets/previews/homecare.webp'
import drivebridgePreview from '../assets/previews/drivebridge.webp'
import antigravityPreview from '../assets/previews/antigravity.webp'
import imovPreview from '../assets/previews/imov.webp'
import coffeePreview from '../assets/previews/coffee.webp'
import './sections.css'

export const contacts = [
  { label: 'WhatsApp', href: 'https://wa.me/62895605428748', handle: '+62 895 6054 28748' },
  { label: 'Instagram', href: 'https://www.instagram.com/rftz_alfathulakbar/', handle: '@rftz_alfathulakbar' },
  { label: 'GitHub', href: 'https://github.com/Anakkucing7', handle: 'Anakkucing7' },
]

const email = 'alfathulakbar70@gmail.com'
const contactChannels = [{ label: 'Email', href: 'mailto:' + email, handle: email }, ...contacts]

// Keep the IDs stable across project links, book captions and saved bookmarks.
export const projects = [
  {
    id: 'prpdn',
    name: 'PRPDN',
    note: 'Missing data and zero are two very different things on a map.',
    category: 'Regional data platform · Team project',
    description: 'Our team built a platform for importing and validating regional datasets. Interactive maps and trend charts let readers compare regional competitiveness (IDSD) and fiscal capacity (KFD) across Indonesia’s provinces and years.',
    stack: 'Next.js · TypeScript · Prisma · TiDB · MapLibre GL · ECharts',
    repo: 'https://github.com/Anakkucing7/prpdn',
    demo: 'https://prpdn.vercel.app/',
    preview: prpdnPreview,
  },
  {
    id: 'homecare',
    name: 'Homecare',
    note: 'A family should see the cost of a visit before they ask for one.',
    category: 'Home nursing services',
    description: 'Patients select nursing services, review the subtotal and request a home visit through WhatsApp. A protected dashboard lets the owner update services, prices, photos and testimonials.',
    stack: 'Next.js · React · TypeScript · Tailwind CSS · Supabase · PostgreSQL',
    repo: 'https://github.com/Anakkucing7/homcare',
    demo: 'https://homcare.vercel.app/',
    preview: homecarePreview,
  },
  {
    id: 'businessos',
    name: 'BusinessOS',
    note: 'Two taps on Pay should still mean one sale and one stock update.',
    category: 'Business operations · In development',
    description: 'A modular point of sale for multiple businesses. The local demo handles checkout, receipts and stock updates. The tenant-aware API supports catalogs and stock transfers. Purchasing and receiving are still at the database schema stage.',
    stack: 'React · TypeScript · Vite · Node.js · Prisma · PostgreSQL · SQLite',
    repo: 'https://github.com/Anakkucing7/businessos',
  },
  {
    id: 'drivebridge',
    name: 'DriveBridge',
    note: 'Downloading a file should be easy, even on an older laptop.',
    category: 'File download utility',
    description: 'DriveBridge checks public links through the Google Drive API and sends verified downloads directly from Google. Supabase handles rate limits. The responsive interface uses ES5 JavaScript for older browsers and low-spec devices.',
    stack: 'HTML · CSS · JavaScript · Node.js · Google Drive API · Supabase · Vercel',
    repo: 'https://github.com/Anakkucing7/DriveBridge',
    demo: 'https://drivebridge-one.vercel.app/',
    preview: drivebridgePreview,
  },
  {
    id: 'antigravity',
    name: 'Antigravity Clone',
    note: 'Video seeking starts with a simple request for a range of bytes.',
    category: 'Front-end study',
    description: 'A study of scroll motion and WebGL particles in a static export of the Google Antigravity site. The project includes a particle worker fix and a local Node.js server that supports seeking through video.',
    stack: 'JavaScript · GSAP · Three.js · Node.js',
    repo: 'https://github.com/Anakkucing7/antigravity-clone',
    demo: 'https://anakkucing7.github.io/antigravity-clone/',
    preview: antigravityPreview,
  },
  {
    id: 'imov',
    name: 'IMOV',
    note: 'Even with motion turned off, the ribbon should guide the eye.',
    category: 'Adaptive Premium · Prototype',
    description: 'This prototype explores discovery of digital products and developer services. A 3D ribbon adapts to motion preferences and leads into a category preview. Commerce and AI-assisted creation are still planned.',
    stack: 'Next.js · React · TypeScript · Three.js · React Three Fiber',
    repo: 'https://github.com/Anakkucing7/imov',
    demo: 'https://imov-pi.vercel.app/',
    preview: imovPreview,
  },
  {
    id: 'coffee',
    name: 'Coffee First',
    note: 'Some visitors want the menu. Others are already on their way.',
    category: 'Café website',
    description: 'An editorial site for a café in Jatiwaringin. Visitors can explore the drinks and photo gallery, check opening hours and get directions from a single mobile-friendly page.',
    stack: 'HTML · CSS · JavaScript',
    repo: 'https://github.com/Anakkucing7/coffee-first',
    demo: 'https://anakkucing7.github.io/coffee-first/',
    preview: coffeePreview,
  },
]

function SectionHeading({ id, label, title }: { id: string; label: string; title: string }) {
  return (
    <div className="section__header reveal-up">
      <span className="section__label mono">{label}</span>
      <h2 className="section__title" id={id}>{title}<span>.</span></h2>
    </div>
  )
}

function ExternalArrow() {
  return <svg className="icon" aria-hidden="true"><use href="#external" /></svg>
}

function CheckoutFlow() {
  return (
    <div className="transaction" role="group" aria-label="Local demo checkout flow">
      <p className="mono">BusinessOS &nbsp; / &nbsp; SQLite demo</p>
      <ol>
        <li>Review cart</li>
        <li>Validate payment</li>
        <li>Save sale &amp; update stock</li>
        <li>Issue receipt</li>
      </ol>
    </div>
  )
}

function ProjectDetails({ project }: { project: (typeof projects)[number] }) {
  const { name, preview, category, description, stack, repo, demo } = project
  return (
    <>
      {preview ? (
        <img className="project-card__thumb" src={preview} width="1360" height="860" alt={name + ' homepage'} loading="lazy" />
      ) : <CheckoutFlow />}
      <p className="project-card__category mono">{category}</p>
      <p className="project-card__desc">{description}</p>
      <p className="project-card__stack">{stack}</p>
      <div className="project-card__actions">
        <a href={repo} target="_blank" rel="noopener" className="text-link" aria-label={name + ' on GitHub'}>
          GitHub <ExternalArrow />
        </a>
        {demo && (
          <a href={demo} target="_blank" rel="noopener" className="text-link" aria-label={name + ' live demo'}>
            Live demo <ExternalArrow />
          </a>
        )}
      </div>
    </>
  )
}

function projectId(hash: string) {
  return projects.find(project => '#' + project.id === hash)?.id
}

type ProjectSelection = { onSelect: (id: string) => void }

function ProjectIndex({ onSelect }: ProjectSelection) {
  const grid = useRef<HTMLDivElement>(null)
  const [selection, setSelection] = useState(() => ({ id: projectId(location.hash), focus: false }))

  useEffect(() => {
    // Handle the book captions and project titles together, including repeated
    // visits to the same hash, which don't dispatch a hashchange event.
    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      const link = event.target instanceof Element ? event.target.closest('a[href^="#"]') : null
      const hash = link?.getAttribute('href')
      if (!hash) return
      const id = projectId(hash)
      if (!id) return
      event.preventDefault()
      if (location.hash !== hash) history.pushState(null, '', hash)
      setSelection({ id, focus: true })
    }
    function onHashChange() {
      const id = projectId(location.hash)
      if (id) setSelection({ id, focus: false })
    }
    document.addEventListener('click', onClick)
    window.addEventListener('hashchange', onHashChange)
    return () => {
      document.removeEventListener('click', onClick)
      window.removeEventListener('hashchange', onHashChange)
    }
  }, [])

  // Scroll after the previous detail has collapsed and the selected one is laid out.
  useLayoutEffect(() => {
    const index = grid.current
    if (!index || !selection.id) return
    const title = index.querySelector<HTMLAnchorElement>('#' + selection.id + ' h3 a')
    if (!title) return
    onSelect(selection.id)
    if (selection.focus) title.focus({ preventScroll: true })
    if (window.matchMedia('(max-width: 849px)').matches) {
      title.scrollIntoView({ block: 'start' })
      return
    }
    const top = index.getBoundingClientRect().top
    const header = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
    const margin = parseFloat(getComputedStyle(index).scrollMarginTop)
    if (title.getBoundingClientRect().bottom - top > innerHeight - header - margin) {
      title.scrollIntoView({ block: 'end' })
    } else if (top < header || top > header + margin + 1) {
      index.scrollIntoView({ block: 'start' })
    }
  }, [selection, onSelect])

  return (
    <div ref={grid} className="projects__grid">
      {projects.map((project, index) => {
        const { id, name } = project
        const active = selection.id ? id === selection.id : index === 0
        return (
          <article className="project-card" id={id} key={id}>
            <h3 className="project-card__title">
              <a href={'#' + id} aria-controls={id + '-details'} aria-expanded={active} aria-current={active || undefined}>
                <span className="mono">{String(index + 1).padStart(2, '0')}</span>
                <span>{name}</span>
                <svg className="icon" aria-hidden="true"><use href="#arrow" /></svg>
              </a>
            </h3>
            <div className="project-card__body" id={id + '-details'} hidden={!active}>
              <ProjectDetails project={project} />
            </div>
          </article>
        )
      })}
    </div>
  )
}

export default function Sections({ onSelect }: ProjectSelection) {
  useEffect(() => {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('is-visible')
        observer.unobserve(entry.target)
      }
    }, { threshold: 0.08 })
    document.querySelectorAll('.reveal-up, .contact__channel, .footer__inner, .project-card__title')
      .forEach(item => observer.observe(item))
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <section className="section" id="about" aria-labelledby="about-title">
        <div className="container about__grid reveal-up">
          <h2 className="section__label mono" id="about-title">01 / About me</h2>
          <div className="about__intro">
            <p className="about__lead">I’m Refitz Al Fathul Akbar, an Information Technology student and full-stack developer based in Jakarta.</p>
            <div className="about__text">
              <p>I start by following a task from beginning to end. What happens to stock after a cashier prints a receipt? What information does a nurse need before a visit? Those questions shape the interface, the API and the data model.</p>
              <p>I’m interested in application architecture, business information systems and automating the handoffs between tools. I use AI-assisted development to explore approaches, then check the code against the workflow it’s meant to support.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section projects" id="projects" aria-labelledby="projects-title">
        <div className="container">
          <SectionHeading id="projects-title" label="02 / Portfolio" title="Selected projects" />
          <ProjectIndex onSelect={onSelect} />
        </div>
      </section>

      <section className="section" id="skills" aria-labelledby="stack-title">
        <div className="container">
          <SectionHeading id="stack-title" label="03 / Toolkit" title="Technology stack" />
          <dl className="skills__grid">
            <div className="reveal-up">
              <dt>Languages</dt>
              <dd>JavaScript, TypeScript <span>Previous experience with Python for data extraction.</span></dd>
            </div>
            <div className="reveal-up">
              <dt>Frontend</dt>
              <dd>HTML, CSS, React, Next.js, Tailwind CSS <span>MapLibre GL and ECharts for regional data. Three.js and React Three Fiber for IMOV.</span></dd>
            </div>
            <div className="reveal-up">
              <dt>Backend</dt>
              <dd>Node.js, Next.js route handlers, Supabase Auth <span>API integration with Google Drive and protected access for Homecare.</span></dd>
            </div>
            <div className="reveal-up">
              <dt>Databases</dt>
              <dd>PostgreSQL, SQLite, TiDB <span>Prisma for data access and migrations. SQLite powers the local BusinessOS demo.</span></dd>
            </div>
            <div className="reveal-up">
              <dt>Tools &amp; platforms</dt>
              <dd>Git, GitHub, Vite, Vercel, Supabase <span>Version control, local development, deployment and managed storage.</span></dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="section section--contact" id="contact" aria-labelledby="contact-title">
        <div className="container">
          <SectionHeading id="contact-title" label="04 / Contact" title="Get in touch" />
          <div className="contact__grid">
            <p>Have a project in mind? Tell me who it’s for and what you’d like them to be able to do.</p>
            <div className="contact__channels">
              {contactChannels.map(({ label, handle, href }) => (
                <a key={label} href={href} target={href.startsWith('mailto:') ? undefined : '_blank'} rel="noopener" className="contact__channel">
                  <span className="mono">{label}</span><span>{handle}</span>
                  <ExternalArrow />
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <p>© {new Date().getFullYear()} Refitz Al Fathul Akbar</p>
        <nav aria-label="Footer">
          <a href="#about" className="text-link">About</a>
          <a href="#projects" className="text-link">Projects</a>
          <a href="#skills" className="text-link">Stack</a>
          <a href="#hero" className="text-link">
            Back to top <svg className="icon up" aria-hidden="true"><use href="#arrow" /></svg>
          </a>
        </nav>
      </div>
    </footer>
  )
}
