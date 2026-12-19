import { useEffect, useState } from 'react'
import Elias, { type EliasBook } from '@/components/ui/elias-author-hero'
import portrait from '../assets/refitz-editorial.webp'
import Sections, { Footer, contacts, projects } from './Sections'

type Edition = [string, EliasBook['art'], string, string]
const editions: Record<string, Edition> = {
  prpdn: ['PRPDN', 'sunrise', 'Regional\ndata', 'Compare IDSD and KFD across provinces and years on maps and charts.'],
  homecare: ['Home\ncare', 'days', 'Home\nvisits', 'Choose nursing services, review the cost and request a visit on WhatsApp.'],
  businessos: ['Business\nOS', 'lamp', 'At the\nregister', 'The local demo records a sale and updates stock in a single transaction.'],
  drivebridge: ['Drive\nBridge', 'path', 'Public\nfiles', 'Check a public Drive link and download the file directly from Google.'],
  antigravity: ['Anti\ngravity\nclone', 'days', 'Scroll\nstudy', 'A front-end study of scroll motion and particles in a static site export.'],
  imov: ['IMOV', 'path', 'Product\npreview', 'A 3D ribbon leads into a preview of digital products and services.'],
  coffee: ['Coffee\nFirst', 'sunrise', 'A café\nguide', 'Explore the drinks and the café before checking hours and directions.']
}
// Alternate ink and paper covers so a change of project reads at a glance.
const covers = {
  sunrise: { cover: 'var(--cover-grey)', type: 'var(--navy-dark)', spine: 'var(--blue)' },
  days: { cover: 'var(--navy)', type: 'var(--canvas)', spine: 'var(--navy-dark)' },
  lamp: { cover: 'var(--cover-fog)', type: 'var(--navy-dark)', spine: 'var(--blue-light)' },
  path: { cover: 'var(--blue)', type: 'var(--canvas)', spine: 'var(--navy)' },
}
const books: EliasBook[] = projects.map((project, index) => {
  const [print, art, chapterTitle, text] = editions[project.id]
  return {
    title: project.name,
    label: project.name,
    href: '#' + project.id,
    coverLines: print.split('\n'),
    topics: project.stack.split(' · ').slice(0, 2),
    art,
    colors: covers[art],
    chapter: 'Project ' + String(index + 1).padStart(2, '0'),
    chapterTitle,
    text,
  }
})

const timeZone = 'Asia/Jakarta'
const clock = new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit' })

export default function Portfolio() {
  const capture = new URLSearchParams(location.search).get('capture') === '1'
  const [selectedProject, setSelectedProject] = useState('projects')
  const [time, setTime] = useState(() => clock.format(new Date()))

  useEffect(() => {
    let timer: number
    function update() {
      setTime(clock.format(new Date()))
      timer = window.setTimeout(update, 60_000 - Date.now() % 60_000)
    }
    update()
    if (['#about', '#projects', '#skills', '#contact'].includes(location.hash)) {
      document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
    }
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    document.documentElement.toggleAttribute('data-paused', capture)
  }, [capture])

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <svg className="symbols" aria-hidden="true">
        <symbol id="arrow" viewBox="0 0 24 24"><path d="M4 12h16m-7-7 7 7-7 7" /></symbol>
        <symbol id="external" viewBox="0 0 24 24"><path d="M5 19 19 5M6 5h13v13" /></symbol>
      </svg>
      <main id="main">
        <Elias
          brand={{ name: '<AF/>', href: '#hero' }}
          navLinks={{
            left: [{ label: 'Home', href: '#hero' }, { label: 'About', href: '#about' }],
            right: [{ label: 'Projects', href: '#projects' }, { label: 'Stack', href: '#skills' }],
          }}
          navCta={{ label: 'Contact', href: '#contact' }}
          navStatus={{ label: 'Jakarta, ID', detail: time + ' WIB' }}
          name={{ first: 'Refitz', last: 'Al Fathul Akbar' }}
          intro={{
            roles: ['Full-stack', 'AI-assisted development'],
            headline: ['Software Developer.'],
            description: 'I build web apps for everyday work, from comparing regional data to ringing up a sale.',
          }}
          portrait={{ src: portrait, width: 1122, height: 1402, alt: 'Refitz Al Fathul Akbar' }}
          books={books}
          bookCard={{ href: '#' + selectedProject, open: 'Open', close: 'Close and advance from', folio: '1' }}
          letter={{
            timeZone,
            eyebrow: 'A letter to tomorrow', greeting: 'Dear tomorrow,', stamp: 'Seal & send',
            postmark: 'Tomorrow', seal: 'R', sealing: 'Sealed for tomorrow',
            messages: projects.map(project => project.note), counter: 'Letter',
          }}
          socialLinks={[...contacts].reverse()}
          reducedMotion={capture || undefined}
        />
        <Sections onSelect={setSelectedProject} />
      </main>
      <Footer />
    </>
  )
}
