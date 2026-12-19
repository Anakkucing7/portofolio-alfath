'use client'

/**
 * Elias: an editorial author hero. A giant outlined name, a cut-out portrait, a hardcover book carousel, a letter
 * to tomorrow that writes itself, an ink splash intro and an ink-spotlight cursor.
 *
 * Content lives in props (see EliasProps); the demo supplies the original author, books and letter.
 *
 * Dependencies: motion (motion/react), lucide-react
 * Fonts: the design uses Inter (900), Figtree (300-600) and IBM Plex Mono (400); load them in the host page, the
 * component falls back to the system sans stack until they are available.
 *
 * Usage: <Elias name={{ first: 'Ada', last: 'Lovelace' }} intro={{ roles: ['Author'], headline: ['Hello'], description: '...' }} />
 */

import { createContext, Fragment, useCallback, useContext, useEffect, useId, useRef, useState, useSyncExternalStore } from 'react'
import type { PointerEvent as ReactPointerEvent, SVGProps } from 'react'
import { animate, AnimatePresence, domAnimation, LazyMotion, m, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'motion/react'
import type { MotionStyle, Transition } from 'motion/react'
import { ArrowRightIcon, ArrowUpRightIcon } from 'lucide-react'

import { cn } from '@/lib/utils'
import './elias-author-hero.css'

/* ------------------------------ Props ------------------------------ */

export interface EliasNavItem {
  /** Visible label of the link */
  label: string
  /** Link target */
  href: string
  /** Marks the current page (renders aria-current="page" and the accent colour) */
  active?: boolean
}

export interface EliasBook {
  href?: string
  /** Small label under the book, e.g. "The Latest Book" */
  label: string
  /** Book title, printed on the spine and used for the accessible name */
  title: string
  /** The cover title, broken by hand into lines */
  coverLines: string[]
  /** Topics listed next to the label */
  topics: string[]
  /** Which built-in pastel cover illustration to draw */
  art: 'sunrise' | 'lamp' | 'path' | 'days'
  /** Cover paper, cover type and spine colours (any CSS colour) */
  colors: { cover: string; type: string; spine: string }
  /** Eyebrow of the first page, e.g. "Chapter one" */
  chapter: string
  /** Title of the first chapter */
  chapterTitle: string
  /** Opening text shown on the first page when the book is open */
  text: string
}

export interface EliasLetter {
  /** Use the same local date as the clock in the navigation. */
  timeZone?: string
  /** Small heading on the sheet and accessible name of the letter */
  eyebrow: string
  /** Greeting line, e.g. "Dear tomorrow," */
  greeting: string
  /** Label of the stamp that presses when a letter is finished */
  stamp: string
  /** Word printed in the postmark, above the date */
  postmark: string
  /** The monogram pressed into the wax seal */
  seal: string
  /** Caption shown with the sealed envelope */
  sealing: string
  /** The promises typed out one after another */
  messages: string[]
  /** Word before the letter counter, e.g. "Letter" (renders "Letter 01 / 04") */
  counter: string
}

export interface EliasSocialLink {
  /** Visible label */
  label: string
  /** Link target, opens in a new tab */
  href: string
}

export interface EliasMotion {
  /** When each part starts revealing, in seconds after the splash opens */
  delays: { nav: number; first: number; last: number; portrait: number; book: number; pad: number; intro: number; socials: number }
  /** Gap between one letter of the name rising and the next, in seconds */
  letterStagger: number
  /** How far each layer drifts as the cursor crosses the hero, in px */
  depth: { portrait: number; first: number; last: number }
  /** The self-writing letter, in seconds */
  letter: { perCharacter: number; pauseAfterPunctuation: number; beforeSeal: number; press: number; sealHold: number }
  /** How far the book turns toward the cursor, in degrees */
  bookTilt: number
  /** How far the cover swings open on hover, in degrees */
  bookOpen: number
  /** How long each book rests before the next slides in, in seconds */
  bookCycle: number
  /** The ink spotlight: radius in px and the delay before it opens, in seconds */
  spotlight: { radius: number; readyAfter: number }
  /** The custom cursor sizes in px and the label shown over the book */
  cursor: { dot: number; ring: number; disc: number; readLabel: string }
}

export interface EliasSplash {
  /** When the outlines start tracing, in seconds */
  drawAt: number
  /** How long an outline takes to trace, in seconds */
  drawDuration: number
  /** When the light sweeps in to fill the letters, in seconds */
  floodAt: number
  /** How long the sweep takes, in seconds */
  floodDuration: number
  /** When the ink page opens onto the hero, in seconds */
  openAt: number
  /** How long the opening takes, in seconds */
  openDuration: number
  /** The longest the splash waits for the display font, in seconds */
  fontTimeout: number
}

type Overrides< T > = { [K in keyof T]?: T[K] extends object ? Partial< T[K] > : T[K] }

export interface EliasProps {
  /** Wordmark in the navbar and where it links. Default: empty */
  brand?: { name: string; href: string }
  /** Navbar links: the first group sits left of the wordmark, the second to its right. Default: none */
  navLinks?: { left: EliasNavItem[]; right: EliasNavItem[] }
  /** The navbar's call-to-action button. Default: not shown */
  navCta?: { label: string; href: string }
  /** The status note at the navbar's left edge (label and detail). Default: empty */
  navStatus?: { label: string; detail: string }
  /** The two giant name lines: the first in the accent colour, the second in ink. Default: empty */
  name?: { first: string; last: string }
  /** Roles, the hand-broken headline lines and the description under them. Default: empty */
  intro?: { roles: string[]; headline: string[]; description: string }
  /** The cut-out portrait (transparent, cropped at the waist); omit to render without one */
  portrait?: { src: string; alt: string; width: number; height: number }
  /** Books shown one at a time in the book card; omit to hide the card. Default: none */
  books?: EliasBook[]
  /** Link and labels shared by the book card. Default: empty */
  bookCard?: { href: string; open: string; close: string; folio: string }
  /** The self-writing letter to tomorrow; omit to hide it */
  letter?: EliasLetter
  /** Social links at the bottom. Default: none */
  socialLinks?: EliasSocialLink[]
  /** Overrides for the motion dials (delays, depth, timings). Default: the original design values */
  motion?: Overrides< EliasMotion >
  /** Overrides for the opening splash timings. Default: the original design values */
  splash?: Partial< EliasSplash >
  /** Forces reduced motion on or off; by default the visitor's prefers-reduced-motion setting is used */
  reducedMotion?: boolean
  /** Extra classes for the outer wrapper */
  className?: string
}

/* ----------------------------- Defaults ----------------------------- */

// One long, soft ease-out shared by every reveal, so the pieces feel like one sequence
const EASE = [0.16, 1, 0.3, 1] as const

const DEFAULT_MOTION: EliasMotion = {
  delays: { nav: 0, first: 0.1, last: 0.25, portrait: 0.4, book: 0.6, pad: 0.7, intro: 0.8, socials: 1.15 },
  letterStagger: 0.055,
  depth: { portrait: 14, first: 6, last: 9 },
  letter: { perCharacter: 0.075, pauseAfterPunctuation: 0.36, beforeSeal: 1.4, press: 0.8, sealHold: 4.8 },
  bookTilt: 14,
  bookOpen: 34,
  bookCycle: 3,
  spotlight: { radius: 145, readyAfter: 2.1 },
  cursor: { dot: 10, ring: 44, disc: 72, readLabel: 'Click' }
}

const DEFAULT_SPLASH: EliasSplash = {
  drawAt: 0.1,
  drawDuration: 0.75,
  floodAt: 0.7,
  floodDuration: 0.65,
  openAt: 1.4,
  openDuration: 0.85,
  fontTimeout: 1.2
}

// When the cursor effects run: a mouse or trackpad, and the wide composition where the layers line up exactly
const MEDIA = {
  finePointer: '(hover: hover) and (pointer: fine)',
  composition: '(min-width: 1024px) and (min-aspect-ratio: 5/4)',
  reducedMotion: '(prefers-reduced-motion: reduce)'
}

interface EliasContextValue {
  BRAND: { name: string; href: string }
  NAV_LINKS: { left: EliasNavItem[]; right: EliasNavItem[] }
  NAV_CTA: { label: string; href: string } | undefined
  NAV_STATUS: { label: string; detail: string }
  NAME: { first: string; last: string }
  INTRO: { roles: string[]; headline: string[]; description: string }
  IMAGES: { portrait: { src: string; alt: string; width: number; height: number } | undefined }
  BOOKS: EliasBook[]
  BOOK_CARD: { href: string; open: string; close: string; folio: string }
  LETTER: EliasLetter
  SOCIAL_LINKS: EliasSocialLink[]
  MOTION: EliasMotion
  SPLASH: EliasSplash
  REDUCED: boolean | undefined
}

const EMPTY_LETTER: EliasLetter = { eyebrow: '', greeting: '', stamp: '', postmark: '', seal: '', sealing: '', messages: [], counter: '' }

const EliasContext = createContext< EliasContextValue | null >(null)

const useElias = () => {
  const value = useContext(EliasContext)

  if (!value) throw new Error('Elias parts must render inside <Elias>')

  return value
}

// The visitor's reduced-motion setting, unless the reducedMotion prop forces it
const useReduce = () => {
  const { REDUCED } = useElias()
  const system = useMediaQuery(MEDIA.reducedMotion)

  return REDUCED ?? system
}

/* ----------------------------- Parts ----------------------------- */

/**
 * Whether the hero's entrance may play. The splash holds it back and flips it the moment it opens onto the hero;
 * every entrance delay counts from that moment
 */
const IntroContext = createContext(true)

const useIntroStarted = () => useContext(IntroContext)

// Whether the hero is on screen in a visible tab; the self-running loops (letter, books) hold while it isn't
const OnScreenContext = createContext(true)

// The stacked hero can span several screens. Hold each loop until its own
// content has entered the viewport, even if the portrait is already in view.
function useVisiblePanel() {
  const visible = useContext(OnScreenContext)
  const panel = useRef<HTMLElement>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const node = panel.current
    if (!node) return
    if (!('IntersectionObserver' in window)) {
      setInView(true)
      return
    }
    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.intersectionRatio >= 0.3)
    }, { threshold: 0.3 })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return [panel, visible && inView] as const
}

// Whether a media query matches, kept in sync as the window or device changes; false on the server
const useMediaQuery = (query: string) => {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query)

      list.addEventListener('change', onChange)

      return () => list.removeEventListener('change', onChange)
    },
    [query]
  )

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false
  )
}

/**
 * One reveal's timing: the shared ease from its delay, or instant when the visitor asks for reduced motion, so
 * the hero simply appears in its final state
 */
const reveal = (reduceMotion: boolean | null, delay: number, duration = 1): Transition => {
  return reduceMotion ? { duration: 0 } : { delay, duration, ease: EASE }
}

/**
 * The ink filters, applied in CSS by id. ea-ink-duotone maps the portrait's brightness from Abyss through Deep Ocean,
 * Ocean Blue and Azure to Snow. ea-ink-outline keeps
 * only a 2px band inside each letter's silhouette.
 */
const AuthorInkFilters = (props: SVGProps< SVGSVGElement >) => {
  return (
    <svg width='0' height='0' aria-hidden focusable='false' className='absolute' {...props}>
      <filter id='ea-ink-duotone' colorInterpolationFilters='sRGB'>
        <feColorMatrix
          type='matrix'
          values='0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0 0 0 1 0'
        />
        <feComponentTransfer>
          <feFuncR type='table' tableValues='0.024 0.043 0.043 0.263 0.965' />
          <feFuncG type='table' tableValues='0.082 0.192 0.380 0.561 0.980' />
          <feFuncB type='table' tableValues='0.145 0.345 0.678 0.820 0.992' />
        </feComponentTransfer>
      </filter>

      {/* Built from the silhouette, not a stroke, so overlapping shapes inside a letter never draw extra lines */}
      <filter id='ea-ink-outline'>
        <feMorphology in='SourceAlpha' operator='erode' radius='2' result='inside' />
        <feComposite in='SourceGraphic' in2='inside' operator='out' />
      </filter>
    </svg>
  )
}

// Calendar with one highlighted day.
const AuthorCoverDays = (props: SVGProps< SVGSVGElement >) => {
  // Five days across, four weeks down; the marked day sits in the third week
  const days = Array.from({ length: 20 }, (_, index) => ({
    x: 20 + (index % 5) * 15,
    y: 84 + Math.floor(index / 5) * 11,
    marked: index === 12
  }))

  return (
    <svg viewBox='0 0 100 139' preserveAspectRatio='xMidYMid slice' aria-hidden {...props}>
      {days.map(day => (
        <circle
          key={`${day.x}-${day.y}`}
          cx={day.x}
          cy={day.y}
          r={day.marked ? 5 : 3.4}
          fill={day.marked ? 'var(--paper)' : 'var(--blue-light)'}
        />
      ))}
    </svg>
  )
}

// A stack of books under a desk lamp.
const AuthorCoverLamp = (props: SVGProps< SVGSVGElement >) => {
  return (
    <svg viewBox='0 0 100 139' preserveAspectRatio='xMidYMid slice' aria-hidden {...props}>
      <circle cx='70' cy='86' r='30' fill='var(--cover-grey)' />
      <circle cx='70' cy='86' r='14' fill='var(--paper)' />
      <rect x='12' y='112' width='56' height='10' rx='1.5' fill='var(--blue)' />
      <rect x='18' y='102' width='46' height='10' rx='1.5' fill='var(--blue-light)' />
      <rect x='14' y='92' width='40' height='10' rx='1.5' fill='var(--paper)' />
      <rect x='0' y='122' width='100' height='17' fill='var(--blue-pale)' />
    </svg>
  )
}

// A winding path and a pale moon.
const AuthorCoverPath = (props: SVGProps< SVGSVGElement >) => {
  return (
    <svg viewBox='0 0 100 139' preserveAspectRatio='xMidYMid slice' aria-hidden {...props}>
      <circle cx='84' cy='30' r='7' fill='var(--paper)' />
      <path
        d='M98 139c-2-20-40-14-36-28s24-12 14-26-46-6-50-18'
        fill='none'
        stroke='var(--blue-light)'
        strokeWidth='8'
        strokeLinecap='round'
      />
      <g fill='var(--paper)'>
        <circle cx='90' cy='126' r='1.6' />
        <circle cx='65' cy='116' r='1.6' />
        <circle cx='73' cy='100' r='1.6' />
        <circle cx='60' cy='88' r='1.6' />
        <circle cx='42' cy='82' r='1.6' />
      </g>
    </svg>
  )
}

// Sunrise over a ruled horizon.
const AuthorCoverSunrise = (props: SVGProps< SVGSVGElement >) => {
  return (
    <svg viewBox='0 0 100 139' preserveAspectRatio='xMidYMid slice' aria-hidden {...props}>
      <circle cx='50' cy='96' r='38' fill='var(--paper)' />
      <path d='M20 96a30 30 0 0 1 60 0Z' fill='var(--blue)' />
      <rect y='96' width='100' height='43' fill='var(--ea-cover)' />
      <rect x='14' y='104' width='72' height='2.4' rx='1.2' fill='var(--blue-light)' />
      <rect x='24' y='112' width='52' height='2.4' rx='1.2' fill='var(--blue-light)' />
      <rect x='34' y='120' width='32' height='2.4' rx='1.2' fill='var(--blue-light)' />
    </svg>
  )
}

type InkButtonProps = {
  label: string
  current?: boolean
  icon?: 'right' | 'up-right'
  href?: string
  disabled?: boolean
  onClick?: () => void
  className?: string
}

/**
 * The hero's one button style: an outlined pill with a blue disc. On hover ink floods the pill outward from the
 * disc, the label turns to the page colour, and the arrow leaves its disc as a fresh one slides in.
 */
const InkButton = ({ label, icon = 'right', href, current, disabled = false, onClick, className }: InkButtonProps) => {
  // Vars
  const Arrow = icon === 'up-right' ? ArrowUpRightIcon : ArrowRightIcon
  const classes = cn('ea-cta', icon === 'up-right' && 'ea-cta-diagonal', className)

  const content = (
    <>
      <span className='ea-cta-label'>{label}</span>
      <span aria-hidden className='ea-cta-mark'>
        <Arrow className='ea-cta-arrow ea-cta-arrow-out' strokeWidth={2} />
        <Arrow className='ea-cta-arrow ea-cta-arrow-in' strokeWidth={2} />
      </span>
    </>
  )

  if (href) {
    return (
      <a href={href} aria-current={current ? 'location' : undefined} className={classes}>
        {content}
      </a>
    )
  }

  return (
    <button type='button' className={classes} disabled={disabled} onClick={onClick}>
      {content}
    </button>
  )
}

type MaskedWordProps = {
  text: string
  delay: number

  // Which edge of its mask each letter enters from
  from: 'below' | 'above'

  // Last letter first when reversed, so a line can be set from the right
  reverse?: boolean
}

/**
 * Splitting a word into letters drops the font's kerning between them, so each pair's kerning is measured once
 * the font has loaded and given back as a margin; the settled word then matches the unsplit one exactly
 */
const measureKerning = (element: HTMLElement, text: string) => {
  const context = document.createElement('canvas').getContext('2d')

  if (!context) return []

  const style = getComputedStyle(element)

  // Measured as drawn: an uppercased name kerns its capitals, not the lowercase letters in the config
  const shown = style.textTransform === 'uppercase' ? text.toUpperCase() : text

  context.font = `${style.fontWeight} 100px ${style.fontFamily}`

  const width = (value: string) => context.measureText(value).width

  return [...shown].map((letter, index) => {
    const next = shown[index + 1]

    return next ? (width(letter + next) - width(letter) - width(next)) / 100 : 0
  })
}

const MaskedWord = ({ text, delay, from, reverse = false }: MaskedWordProps) => {
  // Context
  const { MOTION } = useElias()

  // States
  const [kerning, setKerning] = useState< number[] >([])

  // Refs
  const wordRef = useRef< HTMLSpanElement >(null)

  // Hooks
  const reduceMotion = useReduce()
  const started = useIntroStarted()

  // Vars
  const letters = [...text]
  const offset = from === 'below' ? '105%' : '-105%'

  useEffect(() => {
    let active = true

    document.fonts.ready.then(() => {
      if (active && wordRef.current) setKerning(measureKerning(wordRef.current, text))
    })

    return () => {
      active = false
    }
  }, [text])

  return (
    <span ref={wordRef} aria-hidden className='inline-block whitespace-nowrap'>
      {letters.map((letter, index) => {
        const order = reverse ? letters.length - 1 - index : index

        return (
          <span
            key={`${letter}-${index}`}
            className='ea-letter-mask inline-block'
            style={kerning[index] ? { marginRight: `${kerning[index]}em` } : undefined}
          >
            <m.span
              className='inline-block'
              initial={{ transform: `translateY(${offset})` }}
              animate={started ? { transform: 'translateY(0%)' } : undefined}
              transition={reveal(reduceMotion, delay + order * MOTION.letterStagger, 1.05)}
            >
              {letter === ' ' ? '\u00a0' : letter}
            </m.span>
          </span>
        )
      })}
    </span>
  )
}

type CursorMode = 'dot' | 'link' | 'read'

// The ring trails the dot a little, so the pair reads as ink and the light it throws
const TRAIL_SPRING = { stiffness: 420, damping: 34, mass: 0.5 }

const modeFor = (target: EventTarget | null): CursorMode => {
  if (!(target instanceof Element)) return 'dot'
  const book = target.closest('.ea-book-frame')
  if (book) return book.getAttribute('aria-expanded') === 'true' ? 'dot' : 'read'
  if (target.closest('a, button')) return 'link'

  return 'dot'
}

/**
 * The hero's cursor: a blue ink dot rimmed in the page colour, so it shows on blue, ink and cream alike.
 * Over a link it opens into a thin blue ring; over the book it becomes a solid disc that reads "Click".
 */
const InkCursor = () => {
  // States
  const [mode, setMode] = useState< CursorMode >('dot')

  // Refs
  const rootRef = useRef< HTMLDivElement >(null)
  const modeRef = useRef< CursorMode >('dot')

  // Hooks
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const visible = useMotionValue(0)
  const trailX = useSpring(x, TRAIL_SPRING)
  const trailY = useSpring(y, TRAIL_SPRING)

  // Vars
  const { MOTION } = useElias()
  const { dot, ring, disc, readLabel } = MOTION.cursor

  const echoX = useSpring(trailX, TRAIL_SPRING)
  const echoY = useSpring(trailY, TRAIL_SPRING)
  const strength = useTransform(() => Math.min(1, Math.hypot(x.get() - trailX.get(), y.get() - trailY.get()) / 28) * visible.get())

  useEffect(() => {
    const root = document.documentElement
    const controller = new AbortController()
    const options = { passive: true, signal: controller.signal }
    let frame = 0

    function refresh() {
      frame = 0
      if (!visible.get()) return
      const under = document.elementFromPoint(x.get(), y.get())
      const next = modeFor(under)
      rootRef.current?.classList.toggle('is-dark', !!under?.closest('.projects,.section--contact,.footer,.ea-splash'))
      if (next !== modeRef.current) {
        modeRef.current = next
        setMode(next)
      }
    }

    function queue() {
      if (!frame) frame = requestAnimationFrame(refresh)
    }

    function hide() {
      visible.set(0)
      root.classList.remove('ea-has-cursor')
    }

    function move(event: PointerEvent) {
      if (event.pointerType !== 'mouse') return hide()
      x.set(event.clientX)
      y.set(event.clientY)
      if (!visible.get()) {
        trailX.jump(event.clientX)
        trailY.jump(event.clientY)
        echoX.jump(event.clientX)
        echoY.jump(event.clientY)
        visible.set(1)
        root.classList.add('ea-has-cursor')
      }
      queue()
    }

    window.addEventListener('pointermove', move, options)
    window.addEventListener('click', queue, options)
    window.addEventListener('keydown', event => {
      if (event.key === 'Tab') hide()
      else queue()
    }, options)
    window.addEventListener('scroll', queue, options)
    window.addEventListener('resize', queue, options)
    window.addEventListener('blur', hide, options)
    root.addEventListener('pointerleave', hide, options)
    root.addEventListener('pointercancel', hide, options)
    document.addEventListener('visibilitychange', hide, options)
    return () => {
      controller.abort()
      cancelAnimationFrame(frame)
      hide()
    }
  }, [x, y, visible, trailX, trailY, echoX, echoY])

  return (
    <div ref={rootRef} aria-hidden data-mode={mode} className='ea-cursor pointer-events-none fixed inset-0 z-[60] overflow-hidden'>
      {mode === 'dot' && <>
        <m.span className="ea-trail" style={{ x: trailX, y: trailY, opacity: strength }} />
        <m.span className="ea-trail ea-echo" style={{ x: echoX, y: echoY, opacity: strength }} />
      </>}
      {/* The ring and the disc share the trailing position; only one is ever open */}
      <m.div className='absolute top-0 left-0' style={{ x: trailX, y: trailY, opacity: visible }}>
        <m.div
          className='border-ea-accent absolute rounded-full border-[1.5px]'
          style={{ width: ring, height: ring, left: -ring / 2, top: -ring / 2 }}
          initial={{ transform: 'scale(0.2)', opacity: 0 }}
          animate={mode === 'link' ? { transform: 'scale(1)', opacity: 1 } : { transform: 'scale(0.2)', opacity: 0 }}
          transition={{ duration: 0.35, ease: EASE }}
        />
        <m.div
          className='bg-ea-accent text-ea-page absolute grid place-items-center rounded-full text-[11px] font-medium tracking-[0.18em] uppercase'
          style={{ width: disc, height: disc, left: -disc / 2, top: -disc / 2 }}
          initial={{ transform: 'scale(0)', opacity: 0 }}
          animate={mode === 'read' ? { transform: 'scale(1)', opacity: 1 } : { transform: 'scale(0)', opacity: 0 }}
          transition={{ duration: 0.4, ease: EASE }}
        >
          {readLabel}
        </m.div>
      </m.div>

      <m.div className='absolute top-0 left-0' style={{ x, y, opacity: visible }}>
        <m.div
          className='bg-ea-accent ring-ea-page absolute rounded-full ring-2'
          style={{ width: dot, height: dot, left: -dot / 2, top: -dot / 2 }}
          animate={{ transform: mode === 'dot' ? 'scale(1)' : mode === 'link' ? 'scale(0.5)' : 'scale(0)' }}
          transition={{ duration: 0.3, ease: EASE }}
        />
      </m.div>
    </div>
  )
}

// A slow-in, slow-out curve for the moves that travel across the screen: the light's sweep and the opening
const SWEEP_EASE = [0.76, 0, 0.24, 1] as const

// The light's radius at the start and end of its flood, drawn as a scale of the start circle so it runs on transforms
const FLOOD = { fromRadius: 70, toRadius: 760 }

type InkSplashProps = { onOpen: () => void }

/**
 * The opening scene on a page of ink. The name is drawn in outline as if on a proof, a circle of light
 * sweeps in and floods the letters solid, then the light opens from the centre into a hole onto the hero.
 */
const InkSplash = ({ onOpen }: InkSplashProps) => {
  // Context
  const { INTRO, NAME, SPLASH } = useElias()

  // States
  const [tracing, setTracing] = useState(false)
  const [done, setDone] = useState(false)

  // Refs
  const openedRef = useRef(false)

  // Hooks
  const clipId = useId()
  const hole = useMotionValue(0)
  const holeEdge = useTransform(hole, value => value - 1)
  const maskImage = useMotionTemplate`radial-gradient(circle ${hole}px at 50% 50%, transparent ${holeEdge}px, #000 ${hole}px)`

  const wipeId = useId()

  const open = useCallback(() => {
    if (openedRef.current) return

    openedRef.current = true
    onOpen()

    // Grows until the hole passes the screen's corners
    const radius = Math.hypot(window.innerWidth, window.innerHeight) / 2 + 24

    animate(hole, radius, { duration: SPLASH.openDuration, ease: SWEEP_EASE }).then(() => setDone(true))
  }, [hole, onOpen])

  // Waits for the display font so the outlines trace the real letters, but never longer than fontTimeout
  useEffect(() => {
    let active = true
    const timeout = new Promise(resolve => window.setTimeout(resolve, SPLASH.fontTimeout * 1000))

    Promise.race([document.fonts.ready, timeout]).then(() => {
      if (active) setTracing(true)
    })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!tracing) return

    const timer = window.setTimeout(open, SPLASH.openAt * 1000)

    return () => window.clearTimeout(timer)
  }, [tracing, open])

  // Holds the page still while the splash covers it, and lets any key skip straight to the opening
  useEffect(() => {
    if (done) return

    const root = document.documentElement
    const previous = root.style.overflow

    root.style.overflow = 'hidden'
    window.addEventListener('keydown', open)
    window.addEventListener('wheel', open, { passive: true })

    return () => {
      root.style.overflow = previous
      window.removeEventListener('keydown', open)
      window.removeEventListener('wheel', open)
    }
  }, [done, open])

  if (done) return null

  return (
    <m.div
      aria-hidden
      className='ea-splash bg-ea-ink fixed top-0 left-0 z-50 flex h-svh w-full flex-col'
      style={{ maskImage, WebkitMaskImage: maskImage }}
      onPointerDown={open}
    >
      <div className='ea-wrap flex h-19 shrink-0 items-center'>
        <m.p
          className='text-ea-page/70 flex gap-[0.6em] text-[11px] font-medium tracking-[0.2em] uppercase'
          initial={{ opacity: 0 }}
          animate={tracing ? { opacity: 1 } : undefined}
          transition={{ delay: 0.2, duration: 0.8 }}
        >
          {INTRO.roles.map((role, index) => (
            <Fragment key={role}>
              {index > 0 && <span className='text-ea-accent'>/</span>}
              <span>{role}</span>
            </Fragment>
          ))}
        </m.p>
      </div>

      {/* Centred in the whole screen, not under the label row, so the name sits at the true middle */}
      <div className='pointer-events-none absolute inset-0 flex items-center justify-center'>
        {/* The view box hugs the letters (S top to O bottom) with equal margins above and below */}
        <svg viewBox='0 23 1000 414' className='ea-splash-name font-ea-display font-black'>
          <defs>
            <clipPath id={wipeId}>
              {/* The pen: a wipe that crosses the name left to right, leaving the outlines behind it */}
              <m.rect
                x={0}
                y={0}
                width={1000}
                height={440}
                style={{ originX: 0 }}
                initial={{ scaleX: 0 }}
                animate={tracing ? { scaleX: 1 } : undefined}
                transition={{ delay: SPLASH.drawAt, duration: SPLASH.drawDuration, ease: EASE }}
              />
            </clipPath>
            <clipPath id={clipId}>
              {/* The light: it slides in from the left, widening until it has flooded every letter */}
              <m.circle
                cx={0}
                cy={230}
                r={FLOOD.fromRadius}
                initial={{ x: -260, scale: 1 }}
                animate={tracing ? { x: 500, scale: FLOOD.toRadius / FLOOD.fromRadius } : undefined}
                transition={{ delay: SPLASH.floodAt, duration: SPLASH.floodDuration, ease: SWEEP_EASE }}
              />
            </clipPath>
          </defs>

          {/* Outlines come from the letters' silhouettes, so overlapping shapes inside a letter never show */}
          <g clipPath={`url(#${wipeId})`} filter='url(#ea-ink-outline)' textAnchor='middle'>
            <text x={500} y={255} fontSize={298} textLength={965} lengthAdjust='spacingAndGlyphs' letterSpacing='0.02em' fill='var(--color-ea-accent)'>
              {NAME.first.toUpperCase()}
            </text>
            <text x={500} y={424} fontSize={180} textLength={965} lengthAdjust='spacingAndGlyphs' letterSpacing='0.02em' fill='var(--color-ea-page)'>
              {NAME.last.toUpperCase()}
            </text>
          </g>

          <g clipPath={`url(#${clipId})`} textAnchor='middle'>
            <text x={500} y={255} fontSize={298} textLength={965} lengthAdjust='spacingAndGlyphs' letterSpacing='0.02em' fill='var(--color-ea-accent)'>
              {NAME.first.toUpperCase()}
            </text>
            <text x={500} y={424} fontSize={180} textLength={965} lengthAdjust='spacingAndGlyphs' letterSpacing='0.02em' fill='var(--color-ea-page)'>
              {NAME.last.toUpperCase()}
            </text>
          </g>
        </svg>
      </div>
    </m.div>
  )
}

type NavLinkProps = { label: string; href: string; active?: boolean; step: number }

// The wordmark arrives first; each link follows by its distance from it, so the bar opens outward from the centre
const NavLink = ({ label, href, active = false, step }: NavLinkProps) => {
  // Hooks
  const { MOTION } = useElias()
  const reduceMotion = useReduce()
  const started = useIntroStarted()

  return (
    <m.li
      initial={{ opacity: 0, transform: 'translateY(8px)' }}
      animate={started ? { opacity: 1, transform: 'translateY(0px)' } : undefined}
      transition={reveal(reduceMotion, MOTION.delays.nav + 0.15 + step * 0.08, 0.8)}
    >
      <a
        href={href}
        aria-current={active ? 'location' : undefined}
        className={cn(
          'ea-nav-link inline-flex min-h-10 items-center gap-2 font-medium uppercase',
          active ? 'text-ea-accent' : 'text-ea-ink'
        )}
      >
        {/* The label rolls up on hover to reveal a fresh copy of itself from below */}
        <span className='ea-roll'>
          <span>{label}</span>
          <span aria-hidden>{label}</span>
        </span>
      </a>
    </m.li>
  )
}

const HeroNavbar = () => {
  // Hooks
  const { BRAND, MOTION, NAV_CTA, NAV_LINKS, NAV_STATUS } = useElias()
  const reduceMotion = useReduce()
  const started = useIntroStarted()

  // Vars
  const { left, right } = NAV_LINKS
  const [current, setCurrent] = useState('#hero')
  useEffect(() => {
    const header = document.querySelector('.ea-header')!
    const sections = [...document.querySelectorAll<HTMLElement>('main section[id]')]
    let frame = 0
    const refresh = () => {
      frame = 0
      const limit = header.clientHeight + 60
      const atBottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 2
      const active = atBottom ? sections.at(-1) : sections.filter(item => item.getBoundingClientRect().top <= limit).at(-1)
      setCurrent('#' + (active?.id ?? 'hero'))
      header.classList.toggle('is-pinned', scrollY > 40)
    }
    const update = () => { if (!frame) frame = requestAnimationFrame(refresh) }
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    refresh()
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return (
    <header className='ea-header'>
      <nav aria-label='Main' className='ea-nav ea-wrap'>
        <a
          aria-label="Refitz Al Fathul Akbar, home"
          href={BRAND.href}
          className='ea-nav-logo font-ea-display text-ea-accent overflow-y-clip leading-none font-black tracking-[-0.045em] uppercase'
        >
          <m.span
            className='block'
            initial={{ transform: 'translateY(105%)' }}
            animate={started ? { transform: 'translateY(0%)' } : undefined}
            transition={reveal(reduceMotion, MOTION.delays.nav, 0.9)}
          >
            {BRAND.name}
          </m.span>
        </a>

        <m.p
          className='ea-nav-status'
          initial={{ opacity: 0 }}
          animate={started ? { opacity: 1 } : undefined}
          transition={reveal(reduceMotion, MOTION.delays.nav + 0.5, 0.8)}
        >
          {NAV_STATUS.label}
          <span aria-hidden className='text-ea-accent'>
            ·
          </span>
          <span className='text-ea-ink'>{NAV_STATUS.detail}</span>
        </m.p>

        <ul className='ea-nav-left'>
          {left.map((link, index) => (
            <NavLink key={link.label} {...link} active={current === link.href} step={left.length - 1 - index} />
          ))}
        </ul>

        <ul className='ea-nav-right'>
          {right.map((link, index) => (
            <NavLink key={link.label} {...link} active={current === link.href} step={index} />
          ))}
        </ul>

        <m.div
          className={cn('ea-nav-cta', NAV_CTA?.href === current && 'is-current')}
          initial={{ opacity: 0, transform: 'translateY(8px)' }}
          animate={started ? { opacity: 1, transform: 'translateY(0px)' } : undefined}
          transition={reveal(reduceMotion, MOTION.delays.nav + 0.15 + right.length * 0.08, 0.8)}
        >
          {NAV_CTA && <InkButton label={NAV_CTA.label} href={NAV_CTA.href} current={NAV_CTA.href === current} icon='up-right' />}
        </m.div>
      </nav>
    </header>
  )
}

/**
 * Each line is wiped in from the top as it settles, like a line being written onto the page. The wipe ends
 * past the line's edges so descenders and tracking are never cut once it has finished
 */
const WRITTEN = {
  hidden: { opacity: 0, transform: 'translateY(0.45em)', clipPath: 'inset(0% 0% 100% 0%)' },
  shown: { opacity: 1, transform: 'translateY(0em)', clipPath: 'inset(-20% -5% -35% -5%)' }
}

const AuthorIntro = () => {
  // Hooks
  const { INTRO, MOTION } = useElias()
  const reduceMotion = useReduce()
  const started = useIntroStarted()

  // Vars
  const start = MOTION.delays.intro

  return (
    <div className='ea-intro'>
      <m.p
        className='ea-intro-roles text-ea-ink font-medium uppercase'
        initial={WRITTEN.hidden}
        animate={started ? WRITTEN.shown : undefined}
        transition={reveal(reduceMotion, start, 0.9)}
      >
        {INTRO.roles.map((role, index) => (
          <Fragment key={role}>
            {index > 0 && (
              <span aria-hidden className='text-ea-accent'>
                /
              </span>
            )}
            <span>{role}</span>
          </Fragment>
        ))}
      </m.p>

      <p className='ea-intro-headline text-ea-ink font-medium'>
        {INTRO.headline.map((line, index) => (
          <m.span
            key={line}
            className='block'
            initial={WRITTEN.hidden}
            animate={started ? WRITTEN.shown : undefined}
            transition={reveal(reduceMotion, start + 0.1 + index * 0.09, 1)}
          >
            {line}
          </m.span>
        ))}
      </p>

      {/* The rule is drawn left to right with a pen-stroke ease once the heading has landed */}
      <m.hr
        className='ea-intro-rule bg-ea-accent origin-left border-0'
        initial={{ transform: 'scaleX(0)' }}
        animate={started ? { transform: 'scaleX(1)' } : undefined}
        transition={reveal(reduceMotion, start + 0.45, 0.9)}
      />

      <m.p
        className='ea-intro-description text-ea-muted font-light'
        initial={{ opacity: 0, transform: 'translateY(10px)' }}
        animate={started ? { opacity: 1, transform: 'translateY(0px)' } : undefined}
        transition={reveal(reduceMotion, start + 0.55, 0.9)}
      >
        {INTRO.description}
      </m.p>
      <m.div className="ea-actions" initial={WRITTEN.hidden} animate={started ? WRITTEN.shown : undefined}
        transition={reveal(reduceMotion, start + 0.65, 0.9)}>
        <InkButton href="#projects" label="View projects" />
        <a className="text-link" href="#contact">Get in touch <ArrowUpRightIcon size={17} aria-hidden /></a>
      </m.div>
    </div>
  )
}

const SocialLinks = () => {
  // Hooks
  const { MOTION, SOCIAL_LINKS } = useElias()
  const reduceMotion = useReduce()
  const started = useIntroStarted()

  // Vars
  const enter = (step: number) => reveal(reduceMotion, MOTION.delays.socials + step * 0.07, 0.8)

  return (
    <ul
      aria-label='Social links'
      className='ea-socials text-ea-ink flex items-center gap-2.5 text-[14px] lg:gap-2 lg:text-[13px]'
    >
      {SOCIAL_LINKS.map((link, index) => (
        <Fragment key={link.label}>
          {index > 0 && (
            <m.li
              aria-hidden
              className='text-ea-accent'
              initial={{ opacity: 0 }}
              animate={started ? { opacity: 1 } : undefined}
              transition={enter(index * 2 - 1)}
            >
              /
            </m.li>
          )}
          <m.li
            initial={{ opacity: 0, transform: 'translateY(8px)' }}
            animate={started ? { opacity: 1, transform: 'translateY(0px)' } : undefined}
            transition={enter(index * 2)}
          >
            <a href={link.href} target='_blank' rel='noreferrer' className='ea-link inline-flex min-h-10 items-center'>
              {link.label}
            </a>
          </m.li>
        </Fragment>
      ))}
    </ul>
  )
}

type Stage = 'typing' | 'pressing' | 'sealing'

// Tomorrow's date as the postmark shows it, read when the envelope is drawn
const tomorrowLabel = (timeZone?: string) => {
  const date = new Date(Date.now() + 86_400_000)
  return date.toLocaleDateString('en-US', { timeZone, month: 'short', day: 'numeric' })
}

const pad = (value: number) => String(value).padStart(2, '0')

type EnvelopeProps = { date: string }

/**
 * The envelope from the back, built in code, and the sealing in four beats: the letter slides down into the
 * pocket, the flap swings shut over it, the blue wax seal is pressed, and the postmark for the day it opens
 * is stamped on the bottom fold
 */
const Envelope = ({ date }: EnvelopeProps) => {
  // Hooks
  const { LETTER } = useElias()
  const reduceMotion = useReduce()

  // Vars
  const timing = (delay: number, duration: number) =>
    reduceMotion ? { duration: 0 } : { delay, duration, ease: EASE }

  return (
    <span aria-hidden className='ea-envelope'>
      {/* The letter, behind the folds and in front of the envelope's back, so it disappears into the pocket */}
      <m.span
        className='ea-envelope-letter'
        initial={{ transform: 'translateY(-78%)' }}
        animate={{ transform: 'translateY(6%)' }}
        transition={timing(0.2, 1.05)}
      />
      <span className='ea-envelope-side ea-envelope-left' />
      <span className='ea-envelope-side ea-envelope-right' />
      <span className='ea-envelope-bottom' />
      <m.span
        className='ea-envelope-flap'
        initial={{ transform: 'rotateX(180deg)', opacity: 0 }}
        animate={{ transform: 'rotateX(0deg)', opacity: 1 }}
        transition={timing(1.2, 0.95)}
      >
        <span className='ea-envelope-flap-shape' />
      </m.span>
      <m.span
        className='ea-wax-seal font-ea-display'
        initial={{ transform: 'scale(2.2)', opacity: 0 }}
        animate={{ transform: 'scale(1)', opacity: 1 }}
        transition={timing(2.25, 0.55)}
      >
        {LETTER.seal}
      </m.span>
      <m.span
        className='ea-postmark'
        initial={{ transform: 'scale(1.7) rotate(-34deg)', opacity: 0 }}
        animate={{ transform: 'scale(1) rotate(-12deg)', opacity: 1 }}
        transition={timing(2.75, 0.55)}
      >
        <span>{LETTER.postmark}</span>
        <span className='ea-postmark-date'>{date}</span>
      </m.span>
    </span>
  )
}

/**
 * A letter to tomorrow that writes itself. Each promise is typed onto the sheet like a typewriter, the stamp
 * presses once it is finished, and the letter is packed into an envelope, sealed and postmarked for tomorrow;
 * then a fresh sheet arrives with the next promise. Under reduced motion the first letter simply rests, written.
 */
const TomorrowLetter = () => {
  // Context
  const { LETTER, MOTION } = useElias()

  // States
  const [index, setIndex] = useState(0)
  const [typed, setTyped] = useState(0)
  const [stage, setStage] = useState< Stage >('typing')

  // Refs
  const waitedRef = useRef({ step: '', ms: 0 })

  // Hooks
  const reduceMotion = useReduce()
  const started = useIntroStarted()
  const [sheet, onScreen] = useVisiblePanel()

  // Vars
  const timing = MOTION.letter
  const message = LETTER.messages[index]
  const shown = reduceMotion ? message : message.slice(0, typed)
  const finished = shown.length === message.length
  const postmarkDate = stage === 'sealing' ? tomorrowLabel(LETTER.timeZone) : ''
  const swap = reduceMotion ? { duration: 0 } : { duration: 0.75, ease: EASE }

  /**
   * One step of the loop at a time: the next character, the press, the sealing, then the next letter. Off screen
   * or in a hidden tab it holds, and waitedRef keeps how long the step had waited so it picks up with the rest
   */
  useEffect(() => {
    if (!started || reduceMotion || !onScreen) return

    let delay: number
    let step: () => void

    if (stage === 'typing' && typed < message.length) {
      const previous = message[typed - 1] ?? ''

      delay = timing.perCharacter + (/[,.]/.test(previous) ? timing.pauseAfterPunctuation : 0)
      step = () => setTyped(count => count + 1)
    } else if (stage === 'typing') {
      delay = timing.beforeSeal
      step = () => setStage('pressing')
    } else if (stage === 'pressing') {
      delay = timing.press
      step = () => setStage('sealing')
    } else {
      delay = timing.sealHold

      step = () => {
        setIndex(current => (current + 1) % LETTER.messages.length)
        setTyped(0)
        setStage('typing')
      }
    }

    const key = `${index}:${stage}:${typed}`
    const waited = waitedRef.current.step === key ? waitedRef.current.ms : 0
    const begun = performance.now() - waited
    const timer = window.setTimeout(step, Math.max(0, delay * 1000 - waited))

    return () => {
      waitedRef.current = { step: key, ms: performance.now() - begun }
      window.clearTimeout(timer)
    }
  }, [started, reduceMotion, onScreen, index, stage, typed, message, timing])

  return (
    <m.section
      ref={sheet}
      aria-label={LETTER.eyebrow}
      className='ea-pad'
      initial={{ clipPath: 'inset(0% 0% 0% 100%)' }}
      animate={started ? { clipPath: 'inset(-10% -10% 0% -10%)' } : undefined}
      transition={reveal(reduceMotion, MOTION.delays.pad, 1.15)}
    >
      {/* Screen readers get the letter once, as text, instead of every typed character */}
      <p className='sr-only'>{`${LETTER.greeting} ${message}`}</p>

      <div aria-hidden className='ea-pad-inner'>
        <AnimatePresence key={reduceMotion ? 'still' : 'loop'} mode='wait' initial={false}>
          {stage !== 'sealing' || reduceMotion ? (
            <m.div
              key={`sheet-${index}`}
              className='ea-letter-sheet'
              initial={{ opacity: 0, transform: 'translateY(28px) rotate(-1.4deg)' }}
              animate={{ opacity: 1, transform: 'translateY(0px) rotate(-1.4deg)' }}
              exit={{ opacity: 0, transform: 'translateY(40px) scale(0.94) rotate(-1.4deg)' }}
              transition={swap}
            >
              <p className='ea-letter-eyebrow'>{LETTER.eyebrow}</p>
              <span className={cn('ea-letter-stamp', finished && 'is-ready', !reduceMotion && stage === 'pressing' && 'is-pressed')}>
                {LETTER.stamp}
              </span>
              <p className='ea-letter-greeting'>{LETTER.greeting}</p>
              <p className='ea-letter-field ea-letter-read'>
                {shown}
                {stage === 'typing' && !reduceMotion && <span className='ea-letter-caret' />}
              </p>
              <p className='ea-letter-meta'>
                {LETTER.counter} {pad(index + 1)} / {pad(LETTER.messages.length)}
              </p>
            </m.div>
          ) : (
            <m.div
              key={`envelope-${index}`}
              className='ea-letter-envelope-view'
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, x: '70%', rotate: 8 }}
              transition={reduceMotion ? { duration: 0 } : { duration: 0.9, ease: [0.6, 0, 0.35, 1] }}
            >
              <p className='ea-letter-eyebrow'>
                {LETTER.sealing} · {postmarkDate}
              </p>
              <Envelope date={postmarkDate} />
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </m.section>
  )
}

// Each book's pastel cover illustration, by the art name its entry in BOOKS gives
const COVER_ART = { sunrise: AuthorCoverSunrise, lamp: AuthorCoverLamp, path: AuthorCoverPath, days: AuthorCoverDays }

const TURN_SPRING = { stiffness: 160, damping: 20, mass: 0.7 }

// Opening is slower and heavier than the hover turn, like a real cover swinging over
const OPEN_SPRING = { stiffness: 90, damping: 17, mass: 0.9 }

// How the book rests: turned a little so its spine shows, tipped back slightly as if standing on a shelf
const REST = { rotateY: -24, rotateX: 6 }

/**
 * The author's books, one at a time, each built in code as a real hardcover: cover, spine, page edges and back.
 * It turns toward a mouse and its cover lifts on hover. A click opens it where it stands: it turns to face the
 * reader, the cover swings over to the chapter and the first page shows its opening. A second click closes it,
 * and the book slides away as the next one arrives, round and round.
 */
const FeaturedBook = () => {
  // Context
  const { BOOK_CARD, BOOKS, MOTION, NAME } = useElias()

  const [{ index, direction, cycled, manual }, setPage] = useState({
    index: 0, direction: 1, cycled: false, manual: false
  })
  const [phase, setPhase] = useState<'closed' | 'open' | 'closing'>('closed')
  const open = phase === 'open'
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const shownRef = useRef<{ index: number; ms: number } | null>(null)

  // Hooks
  const reduceMotion = useReduce()
  const started = useIntroStarted()
  const [figure, onScreen] = useVisiblePanel()
  const finePointer = useMediaQuery(MEDIA.finePointer)
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const peek = useMotionValue(0)
  const openness = useMotionValue(0)
  const springX = useSpring(pointerX, TURN_SPRING)
  const springY = useSpring(pointerY, TURN_SPRING)
  const springPeek = useSpring(peek, TURN_SPRING)
  const springOpen = useSpring(openness, OPEN_SPRING)

  // Closed, the book rests at an angle and follows the cursor; open, it faces forward with only a slight sway
  const rotateY = useTransform(
    [springX, springOpen],
    ([x, o]: number[]) => (REST.rotateY + x * MOTION.bookTilt) * (1 - o) + x * 3 * o
  )

  const rotateX = useTransform(
    [springY, springOpen],
    ([y, o]: number[]) => (REST.rotateX - y * MOTION.bookTilt * 0.5) * (1 - o) - y * 2 * o
  )

  // Translate by half the scaled width so both arrows clear the open spread.
  const shiftX = useTransform(springOpen, value => `${value * 60}%`)
  const scale = useTransform(springOpen, value => 1 + value * 0.2)
  const shadowScale = useTransform(springOpen, value => 1 + value * 1.1)

  const coverRotate = useTransform(
    [springPeek, springOpen],
    ([p, o]: number[]) => -Math.max(p * MOTION.bookOpen, o * 178)
  )

  // Vars
  const turnActive = finePointer && !reduceMotion && onScreen
  const { delays } = MOTION
  const book = BOOKS[index]
  const CoverArt = COVER_ART[book.art]

  // The cover's colours, handed to the book's CSS so one set of styles draws every cover
  const coverStyle = {
    rotateY,
    rotateX,
    x: shiftX,
    scale,
    '--ea-cover': book.colors.cover,
    '--ea-cover-type': book.colors.type,
    '--ea-spine': book.colors.spine
  } as MotionStyle

  const advance = useCallback((step: number, byHand = true) => {
    setPhase('closed')
    setPage(current => ({
      index: (current.index + step + BOOKS.length) % BOOKS.length,
      direction: step,
      cycled: true,
      manual: byHand
    }))
  }, [BOOKS.length])

  // A visitor selecting a project in the index also chooses its cover.
  useEffect(() => {
    const next = BOOKS.findIndex(item => item.href === BOOK_CARD.href)
    if (next < 0) return
    setPhase('closed')
    setPage(current => current.index === next ? current : {
      index: next, direction: 1, cycled: false, manual: false
    })
  }, [BOOK_CARD.href, BOOKS])

  // The cover can still be opened with the keyboard or a tap when motion is disabled.
  useEffect(() => {
    const value = open ? 1 : 0
    openness.set(value)
    if (reduceMotion || !onScreen) springOpen.jump(value)
  }, [open, reduceMotion, onScreen, openness, springOpen])

  const resetTurn = useCallback(() => {
    pointerX.set(0)
    pointerY.set(0)
    peek.set(0)
  }, [pointerX, pointerY, peek])

  useEffect(() => {
    if (turnActive) return
    resetTurn()
    springX.jump(0)
    springY.jump(0)
    springPeek.jump(0)
  }, [turnActive, resetTurn, springX, springY, springPeek])

  // Escape, a new click and manual navigation can all cancel a pending turn.
  useEffect(() => {
    if (phase === 'closed') return
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPhase('closed')
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [phase])

  useEffect(() => {
    if (phase !== 'closing') return
    const timer = window.setTimeout(() => advance(1), reduceMotion ? 0 : 650)
    return () => window.clearTimeout(timer)
  }, [phase, reduceMotion, advance])

  const handleClick = () => {
    peek.set(0)
    setPhase(open ? 'closing' : 'open')
  }

  // Hover or focus restarts the wait. Going offscreen preserves the elapsed time.
  useEffect(() => {
    if (hovered || focused || phase !== 'closed') {
      shownRef.current = null
      return
    }
    if (!started || reduceMotion || !onScreen || BOOKS.length < 2) return
    const shown = shownRef.current?.index === index ? shownRef.current.ms : 0
    const begun = performance.now() - shown
    const timer = window.setTimeout(
      () => advance(1, false),
      Math.max(0, MOTION.bookCycle * 1000 - shown)
    )
    return () => {
      shownRef.current = { index, ms: performance.now() - begun }
      window.clearTimeout(timer)
    }
  }, [started, hovered, focused, phase, reduceMotion, onScreen, index, advance, MOTION.bookCycle, BOOKS.length])

  const handlePointerEnter = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === 'mouse' && turnActive && !open) peek.set(1)
  }

  const handlePointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (event.pointerType !== 'mouse' || !turnActive) return
    const rect = event.currentTarget.getBoundingClientRect()
    pointerX.set(((event.clientX - rect.left) / rect.width) * 2 - 1)
    pointerY.set(((event.clientY - rect.top) / rect.height) * 2 - 1)
  }

  return (
    <figure
      className='ea-book'
      ref={figure}
      aria-label='Featured projects'
      onPointerEnter={event => { if (event.pointerType === 'mouse') setHovered(true) }}
      onPointerLeave={() => setHovered(false)}
      onPointerDown={() => setFocused(false)}
      onFocus={event => setFocused(event.target.matches(':focus-visible'))}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false)
      }}
      onKeyDown={event => {
        setFocused(true)
        if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey || BOOKS.length < 2) return
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
        event.preventDefault()
        advance(event.key === 'ArrowLeft' ? -1 : 1)
      }}
    >
      <div className='ea-book-controls relative'>
        {BOOKS.length > 1 && (
          <button type='button' className='ea-book-prev' aria-label='Previous project' onClick={() => advance(-1)}>
            <ArrowRightIcon aria-hidden className='rotate-180' size={16} />
          </button>
        )}
        <m.button
          type='button'
          aria-expanded={open}
          aria-label={`${open ? BOOK_CARD.close : BOOK_CARD.open} ${book.title}`}
          className='ea-book-frame block w-full overflow-hidden'
          initial={{ clipPath: 'inset(0% 0% 100% 0%)' }}
          animate={started ? { clipPath: 'inset(0% 0% 0% 0%)' } : undefined}
          transition={reveal(reduceMotion, delays.book, 1.05)}
          onPointerEnter={handlePointerEnter}
          onPointerMove={handlePointerMove}
          onPointerLeave={resetTurn}
          onClick={handleClick}
        >
          <span aria-hidden className='ea-book-stage'>
            <m.span className='ea-book-shadow' style={{ scaleX: shadowScale }} />

            {/* A carousel: the book glides out to the left while the next glides in from the right, side by side */}
            <AnimatePresence key={reduceMotion ? 'still' : 'carousel'} initial={false} custom={direction}>
              <m.span
                key={index}
                className='ea-book-slot'
                initial={{ transform: `translateX(${direction * 100}%)` }}
                animate={{ transform: 'translateX(0%)' }}
                variants={{ leave: (step: number) => ({ transform: `translateX(${-step * 100}%)` }) }}
                exit='leave'
                transition={reduceMotion ? { duration: 0 } : { duration: 0.9, ease: [0.65, 0, 0.35, 1] }}
              >
                <m.span
                  className='ea-book-3d'
                  style={coverStyle}
                  initial={cycled || reduceMotion ? false : { y: '18%', opacity: 0 }}
                  animate={started ? { y: '0%', opacity: 1 } : undefined}
                  transition={reveal(reduceMotion, delays.book + 0.35, 1.1)}
                >
                  <span className='ea-book-back' />
                  <span className='ea-book-edge' />
                  <span className='ea-book-spine'>
                    <span>{book.title}</span>
                  </span>
                  <span className='ea-book-page'>
                    <span className='ea-book-page-text'>{book.text}</span>
                    <span className='ea-book-folio'>{String(index + 1).padStart(2, '0')}</span>
                  </span>
                  {/* The hinge holds the cover at the book's front face; the cover inside it swings over */}
                  <span className='ea-book-hinge'>
                    <m.span className='ea-book-cover' style={{ rotateY: coverRotate }}>
                      <span className='ea-book-cover-front'>
                        <CoverArt className='ea-book-art' />
                        <span className='ea-book-title font-ea-display'>
                          {book.coverLines.map(line => (
                            <span key={line} className='block'>
                              {line}
                            </span>
                          ))}
                        </span>
                        <span className='ea-book-byline'>
                          <span>{`${NAME.first} ${NAME.last}`.trim()}</span>
                        </span>
                      </span>
                      {/* The inside of the cover, facing the reader once it has swung over: the chapter's opening */}
                      <span className='ea-book-cover-inside'>
                        <span className='ea-book-page-chapter'>{book.chapter}</span>
                        <span className='ea-book-inside-title font-ea-display'>{book.chapterTitle}</span>
                      </span>
                    </m.span>
                  </span>
                </m.span>
              </m.span>
            </AnimatePresence>
          </span>
        </m.button>
        {BOOKS.length > 1 && (
          <button type='button' className='ea-book-next' aria-label='Next project' onClick={() => advance(1)}>
            <ArrowRightIcon aria-hidden size={16} />
          </button>
        )}
      </div>
      <p className='sr-only' aria-live='polite' aria-atomic='true'>
        {open ? `${book.title}. ${book.chapter}: ${book.chapterTitle}. ${book.text}` :
          manual ? `${book.title}, ${index + 1} of ${BOOKS.length}` : ''}
      </p>

      <figcaption className='ea-book-caption gap-3'>
        <a
          className='ea-book-link flex items-center gap-[inherit]'
          href={book.href ?? BOOK_CARD.href}
          aria-label={`Read about ${book.title}`}
        >
          <m.span
            className='ea-book-label text-ea-ink mr-auto text-[15px] font-medium whitespace-nowrap'
            initial={{ opacity: 0, transform: 'translateX(-12px)' }}
            animate={started ? { opacity: 1, transform: 'translateX(0px)' } : undefined}
            transition={reveal(reduceMotion, delays.book + 0.45, 0.8)}
          >
            <m.span
              key={index}
              className='block'
              initial={reduceMotion ? false : { opacity: 0, transform: 'translateY(6px)' }}
              animate={{ opacity: 1, transform: 'translateY(0px)' }}
            >
              {book.label}
            </m.span>
          </m.span>
          <m.span
            className='ea-book-topics text-ea-muted text-[13px] whitespace-nowrap'
            initial={{ opacity: 0 }}
            animate={started ? { opacity: 1 } : undefined}
            transition={reveal(reduceMotion, delays.book + 0.6, 0.8)}
          >
            <m.span
              key={index}
              className='block'
              initial={reduceMotion ? false : { opacity: 0, transform: 'translateY(6px)' }}
              animate={{ opacity: 1, transform: 'translateY(0px)' }}
            >
              {book.topics.map((topic, position) => (
                <Fragment key={topic}>
                  {position > 0 && (
                    <span aria-hidden className='text-ea-accent'>
                      {' / '}
                    </span>
                  )}
                  {topic}
                </Fragment>
              ))}
            </m.span>
          </m.span>
          <m.span
            className='ea-book-arrow relative shrink-0 rounded-full after:absolute after:-inset-2'
            initial={{ transform: 'scale(0) rotate(-90deg)' }}
            animate={started ? { transform: 'scale(1) rotate(0deg)' } : undefined}
            transition={reveal(reduceMotion, delays.book + 0.7, 0.7)}
          >
            {/* The same tilted arrow disc as the CONTACT button, swapping its arrow when the book is hovered */}
            <span className='ea-cta-mark ea-cta-diagonal'>
              <ArrowUpRightIcon aria-hidden className='ea-cta-arrow ea-cta-arrow-out' strokeWidth={2} />
              <ArrowUpRightIcon aria-hidden className='ea-cta-arrow ea-cta-arrow-in' strokeWidth={2} />
            </span>
          </m.span>
        </a>
      </figcaption>
    </figure>
  )
}

// Slow and heavy, so the layers ease after the cursor instead of tracking it
const DEPTH_SPRING = { stiffness: 50, damping: 18, mass: 0.9 }

// Quick but soft, so the spotlight glides with the cursor rather than snapping to it
const SPOT_SPRING = { stiffness: 380, damping: 36, mass: 0.6 }

/**
 * Painted back to front: the giant name, the book and the letter to tomorrow, then the portrait. With a mouse, the portrait and
 * the name drift apart for depth, and an ink spotlight follows the cursor: inside it the name and portrait are
 * swapped for outlined type and an ink-and-blue duotone, like a light passed over a printer's proof.
 */
const HeroSection = () => {
  // Context
  const { BOOKS, IMAGES, LETTER: letter, MOTION, NAME, REDUCED } = useElias()

  // States
  const [opened, setOpened] = useState(() => typeof window !== 'undefined' && (!!location.hash || window.scrollY > 0))
  const skipSplash = useRef(opened || !!REDUCED || (typeof window !== 'undefined' && window.matchMedia(MEDIA.reducedMotion).matches))
  const [spotReady, setSpotReady] = useState(false)
  const [onScreen, setOnScreen] = useState(true)

  // Refs
  const sectionRef = useRef< HTMLElement >(null)
  const canvasRef = useRef< HTMLDivElement >(null)
  const spotOpenRef = useRef(false)
  const lastPointer = useRef<{ x: number; y: number } | null>(null)

  // Hooks
  const reduceMotion = useReduce()
  const finePointer = useMediaQuery(MEDIA.finePointer)
  const composition = useMediaQuery(MEDIA.composition)
  const mediaReduced = useMediaQuery(MEDIA.reducedMotion)
  const prefersReduced = REDUCED ?? mediaReduced
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const depthX = useSpring(pointerX, DEPTH_SPRING)
  const depthY = useSpring(pointerY, DEPTH_SPRING)
  const firstX = useTransform(depthX, value => value * -MOTION.depth.first)
  const firstY = useTransform(depthY, value => value * -MOTION.depth.first * 0.4)
  const lastX = useTransform(depthX, value => value * -MOTION.depth.last)
  const lastY = useTransform(depthY, value => value * -MOTION.depth.last * 0.3)

  // The portrait moves sideways only, so its cut-off bottom edge never lifts off the hero's bottom edge
  const portraitX = useTransform(depthX, value => value * MOTION.depth.portrait)

  // The spotlight's centre and radius, in px within the composition, handed to the CSS masks as variables
  const spotX = useMotionValue(0)
  const spotY = useMotionValue(0)
  const spotRadius = useMotionValue(0)
  const spotCentreX = useSpring(spotX, SPOT_SPRING)
  const spotCentreY = useSpring(spotY, SPOT_SPRING)
  const spotXVar = useMotionTemplate`${spotCentreX}px`
  const spotYVar = useMotionTemplate`${spotCentreY}px`
  const spotRadiusVar = useMotionTemplate`${spotRadius}px`

  // Vars
  const { delays, spotlight } = MOTION
  const depthActive = finePointer && !reduceMotion && composition && onScreen
  const spotActive = depthActive && spotReady

  // The entrance waits for the splash to open, or plays at once when the visitor asks for reduced motion
  const started = opened || prefersReduced

  // The custom cursor replaces the system one only with a mouse, and never under reduced motion
  const cursorActive = finePointer && !prefersReduced

  // CSS variables the layer masks read; Motion writes them without re-rendering, though its types omit them
  const spotStyle = { '--ea-spot-x': spotXVar, '--ea-spot-y': spotYVar, '--ea-spot-r': spotRadiusVar } as MotionStyle

  useEffect(() => {
    if (!started || prefersReduced) return

    const timer = window.setTimeout(() => setSpotReady(true), spotlight.readyAfter * 1000)

    return () => window.clearTimeout(timer)
  }, [started, spotlight.readyAfter, prefersReduced])

  // Tracks whether any of the hero is on screen while the tab is visible
  useEffect(() => {
    const section = sectionRef.current

    if (!section || !('IntersectionObserver' in window)) return

    let visible = true

    const update = () => setOnScreen(visible && !document.hidden)

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      update()
    })

    observer.observe(section)
    document.addEventListener('visibilitychange', update)

    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  const handleSplashOpen = useCallback(() => setOpened(true), [])
  useEffect(() => {
    if (prefersReduced) {
      setOpened(true)
      skipSplash.current = true
    }
    if (!depthActive) {
      lastPointer.current = null
      pointerX.set(0)
      pointerY.set(0)
      spotRadius.stop()
      spotRadius.jump(0)
      spotOpenRef.current = false
      depthX.jump(0)
      depthY.jump(0)
    }
  }, [prefersReduced, depthActive, pointerX, pointerY, spotRadius, depthX, depthY])

  const syncSpot = useCallback(() => {
    const point = lastPointer.current
    if (!point || !spotActive || !canvasRef.current) return
    const rect = canvasRef.current.getBoundingClientRect()
    const x = point.x - rect.left
    const y = point.y - rect.top

    if (!spotOpenRef.current) {
      spotOpenRef.current = true

      // Fully closed, it is placed under the cursor first so it opens there instead of gliding over
      if (spotRadius.get() < 1) {
        spotCentreX.jump(x)
        spotCentreY.jump(y)
      }

      animate(spotRadius, spotlight.radius, { duration: 0.6, ease: EASE })
    }

    spotX.set(x)
    spotY.set(y)
  }, [spotActive, spotX, spotY, spotCentreX, spotCentreY, spotRadius, spotlight.radius])

  useEffect(() => {
    if (!spotActive) return
    // A mouse may already be resting on the portrait when the reveal ends.
    syncSpot()
    window.addEventListener('scroll', syncSpot, { passive: true })
    window.addEventListener('resize', syncSpot)
    return () => {
      window.removeEventListener('scroll', syncSpot)
      window.removeEventListener('resize', syncSpot)
    }
  }, [spotActive, syncSpot])

  const handlePointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (!depthActive || event.pointerType !== 'mouse') return
    lastPointer.current = { x: event.clientX, y: event.clientY }
    pointerX.set((event.clientX / window.innerWidth) * 2 - 1)
    pointerY.set((event.clientY / window.innerHeight) * 2 - 1)
    syncSpot()
  }

  const handlePointerLeave = () => {
    lastPointer.current = null
    if (!depthActive) return
    pointerX.set(0)
    pointerY.set(0)
    spotOpenRef.current = false
    animate(spotRadius, 0, { duration: 0.45, ease: EASE })
  }

  return (
    <>
    {cursorActive && <InkCursor />}
    <section
      ref={sectionRef}
      id='hero'
      aria-label={`${NAME.first} ${NAME.last}`}
      className='ea-hero bg-ea-page text-ea-ink font-ea-sans relative'
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <AuthorInkFilters />
      {!skipSplash.current && !prefersReduced && <InkSplash onOpen={handleSplashOpen} />}

      <IntroContext.Provider value={started}>
        <HeroNavbar />

        <div className='ea-wrap ea-stage'>
          <m.div ref={canvasRef} className={cn('ea-canvas', spotActive && 'has-spotlight')} style={spotStyle}>
            <div className='ea-figure'>
              <div className='ea-layer ea-layer-name ea-layer-base'>
                <h1 className='ea-name font-ea-display font-black uppercase'>
                  <span className='sr-only'>{`${NAME.first} ${NAME.last}`}</span>

                  {/* REFITZ is set letter by letter from below; AL FATHUL AKBAR drops in from above, right to left */}
                  <m.span className='ea-name-first text-ea-accent' style={{ x: firstX, y: firstY }}>
                    <MaskedWord text={NAME.first} delay={delays.first} from='below' />
                  </m.span>
                  <m.span className='ea-name-last text-ea-ink' style={{ x: lastX, y: lastY }}>
                    <MaskedWord text={NAME.last} delay={delays.last} from='above' reverse />
                  </m.span>
                </h1>
              </div>

              {spotActive && (
                <div aria-hidden className='ea-layer ea-layer-name ea-layer-ink'>
                  <div className='ea-name font-ea-display font-black uppercase'>
                    <m.span className='ea-name-first ea-ink-first' style={{ x: firstX, y: firstY }}>
                      <span>{NAME.first}</span>
                    </m.span>
                    <m.span className='ea-name-last ea-ink-last' style={{ x: lastX, y: lastY }}>
                      <span>{NAME.last}</span>
                    </m.span>
                  </div>
                </div>
              )}

              <div className='ea-layer ea-layer-portrait ea-layer-base'>
                {/**
                 * Revealed from its bottom edge upward while settling from a slight scale anchored there. It stays fully
                 * opaque throughout, so the name never shows through it while it arrives
                 */}
                {IMAGES.portrait && (
                <m.img
                  src={IMAGES.portrait.src}
                  alt={IMAGES.portrait.alt}
                  width={IMAGES.portrait.width}
                  height={IMAGES.portrait.height}
                  fetchPriority='high'
                  decoding='async'
                  className='ea-portrait origin-bottom'
                  style={{ x: portraitX }}
                  initial={{ clipPath: 'inset(100% 0% 0% 0%)', scale: 1.06 }}
                  animate={started ? { clipPath: 'inset(0% 0% 0% 0%)', scale: 1 } : undefined}
                  transition={reveal(reduceMotion, delays.portrait, 1.3)}
                />
                )}
              </div>

              {spotActive && IMAGES.portrait && (
                <div aria-hidden className='ea-layer ea-layer-portrait ea-layer-ink'>
                  <m.img
                    src={IMAGES.portrait.src}
                    alt=''
                    width={IMAGES.portrait.width}
                    height={IMAGES.portrait.height}
                    decoding='async'
                    className='ea-portrait ea-ink-portrait'
                    style={{ x: portraitX }}
                  />
                </div>
              )}
            </div>

            <AuthorIntro />
            <OnScreenContext.Provider value={onScreen}>
              {letter.messages.length > 0 && <TomorrowLetter />}
              {BOOKS.length > 0 && <FeaturedBook />}
            </OnScreenContext.Provider>
            <SocialLinks />
          </m.div>
        </div>
      </IntroContext.Provider>
    </section>
    </>
  )
}

/* ----------------------------- Root ----------------------------- */

// Fills its container even inside a centring flex/grid host (the hero is a size container, so it has no intrinsic width)
const FILL = { width: '100%' } as const
const Elias = ({
  brand = { name: '', href: '#' },
  navLinks = { left: [], right: [] },
  navCta,
  navStatus = { label: '', detail: '' },
  name = { first: '', last: '' },
  intro = { roles: [], headline: [], description: '' },
  portrait,
  books = [],
  bookCard = { href: '#', open: 'Open', close: 'Close and show the next book', folio: '1' },
  letter,
  socialLinks = [],
  motion,
  splash,
  reducedMotion,
  className
}: EliasProps) => {
  const value: EliasContextValue = {
    BRAND: brand,
    NAV_LINKS: navLinks,
    NAV_CTA: navCta,
    NAV_STATUS: navStatus,
    NAME: name,
    INTRO: intro,
    IMAGES: { portrait },
    BOOKS: books,
    BOOK_CARD: bookCard,
    LETTER: letter ?? EMPTY_LETTER,
    SOCIAL_LINKS: socialLinks,
    MOTION: {
      ...DEFAULT_MOTION,
      ...motion,
      delays: { ...DEFAULT_MOTION.delays, ...motion?.delays },
      depth: { ...DEFAULT_MOTION.depth, ...motion?.depth },
      letter: { ...DEFAULT_MOTION.letter, ...motion?.letter },
      spotlight: { ...DEFAULT_MOTION.spotlight, ...motion?.spotlight },
      cursor: { ...DEFAULT_MOTION.cursor, ...motion?.cursor }
    },
    SPLASH: { ...DEFAULT_SPLASH, ...splash },
    REDUCED: reducedMotion
  }

  return (
    <EliasContext.Provider value={value}>
      <LazyMotion features={domAnimation}>
        <div data-slot='elias' className={cn('bg-ea-page', className)} style={FILL}>
          <HeroSection />
        </div>
      </LazyMotion>
    </EliasContext.Provider>
  )
}

export { Elias }
export default Elias
