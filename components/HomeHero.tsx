import React, { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { hasOptimized, staticLoader } from './optimizedImage'

const SLIDES = [
  '/cms/21b97a43bc01a80f83acc204029f580c03013c6b.jpg', // Sahara dunes, camel caravan
  '/images/hero-bgs/chefchaouen2.jpg', // Rif / Atlas mountains
  '/images/hero-bgs/testemo.jpg', // desert camp at dusk
]
// Descriptive alt text per slide. These are content photos, not decoration, so an
// empty alt costs both accessibility and image search visibility.
const SLIDE_ALTS = [
  'Camel caravan crossing the Sahara dunes on a guided Morocco desert tour',
  'Green hills and cloud-covered peaks of the Rif Mountains near Chefchaouen, Morocco',
  'Desert camp lit by lanterns at dusk in the Moroccan Sahara',
]
const AUTOPLAY_MS = 6000

function HomeHero({ title, tag, p, slides = SLIDES, slideAlts = SLIDE_ALTS }: any) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  // Only the first slide is in the initial HTML. The other slides are added once
  // the page has finished loading, so on a phone they no longer compete with the
  // first photo (the page's main image) for bandwidth.
  const [showRest, setShowRest] = useState(false)
  const timer = useRef<ReturnType<typeof setInterval> | null>(null)
  const count = slides.length

  const go = (n: number) => {
    setShowRest(true)
    setIndex(((n % count) + count) % count)
  }

  useEffect(() => {
    if (count < 2) return
    let t: ReturnType<typeof setTimeout> | undefined
    const reveal = () => {
      t = setTimeout(() => setShowRest(true), 1500)
    }
    if (document.readyState === 'complete') reveal()
    else window.addEventListener('load', reveal, { once: true })
    return () => {
      window.removeEventListener('load', reveal)
      if (t) clearTimeout(t)
    }
  }, [count])

  useEffect(() => {
    if (count < 2 || paused || !showRest) return
    const reduce =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return
    timer.current = setInterval(() => setIndex((i) => (i + 1) % count), AUTOPLAY_MS)
    return () => {
      if (timer.current) clearInterval(timer.current)
    }
  }, [count, paused, showRest])

  useEffect(() => {
    const onVis = () => setPaused(document.hidden)
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [])

  return (
    <section
      className="hero-wrap hero-wrap--compact hero-slider"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
    >
      {slides.map((src: string, i: number) => (
        <div key={src} className={`hero-slider__slide${i === index ? ' is-active' : ''}`} aria-hidden={i !== index}>
          {(i === 0 || showRest) && (
          <Image
            loader={hasOptimized(src) ? staticLoader : undefined}
            src={src}
            alt={slideAlts?.[i] || 'Morocco landscape on an Escorted Morocco Tours trip'}
            fill
            sizes="100vw"
            priority={i === 0}
            style={{ objectFit: 'cover' }}
          />
          )}
        </div>
      ))}
      <div className="hero-wrap__scrim" />

      <div className="container">
        <div className="row no-gutters slider-text align-items-center">
          <div className="col-md-8">
            {tag ? <span className="subheading">{tag}</span> : null}
            <h1 className="mb-3">{title}</h1>
            {p ? <p className="caps">{p}</p> : null}
          </div>
        </div>
      </div>

      {count > 1 && (
        <>
          <button type="button" className="hero-slider__nav hero-slider__nav--prev" aria-label="Previous slide" onClick={() => go(index - 1)}>
            &#8249;
          </button>
          <button type="button" className="hero-slider__nav hero-slider__nav--next" aria-label="Next slide" onClick={() => go(index + 1)}>
            &#8250;
          </button>
          <div className="hero-slider__dots">
            {slides.map((s: string, i: number) => (
              <button
                key={s}
                type="button"
                aria-label={`Go to slide ${i + 1}`}
                aria-current={i === index}
                className={`hero-slider__dot${i === index ? ' is-active' : ''}`}
                onClick={() => go(i)}
              />
            ))}
          </div>
        </>
      )}
    </section>
  )
}

export default HomeHero
