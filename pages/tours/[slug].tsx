import { GetStaticProps } from 'next'
import React, { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { SubmitHandler, useForm } from 'react-hook-form'
import { sanityClient, urlFor } from '../../sanity'
import { PortableText } from '@portabletext/react'
import { createBodyComponents } from '../../components/portableTextComponents'
import { parseTourBody, findIncludedList } from '../../components/tourBody'
import PageHero from '../../components/PageHero'
import TourCard from '../../components/TourCard'
import { getTourRoute } from '../../components/tourRoute'
import { tourPrice } from '../../components/price'
import SEO, { createTourSchema, createBreadcrumbSchema, createFAQSchema } from '../../components/SEO'
import { TRIPADVISOR_URL, TRIPADVISOR_RATING, TRIPADVISOR_REVIEW_COUNT } from '../../components/tripadvisor'

const WHATSAPP = 'https://wa.me/212623668013'
// Same rule as the server check in helpers/sendInquiry.ts, so a typo is caught before sending.
const EMAIL_PATTERN = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/

type FormValues = {
  name: string
  email: string
  arrivalDate: string
  departureDate: string
  travelers: number
  subject: string
  message: string
  website: string
}

type DriveTime = { km: number; minutes: number; mode?: string; from?: string; to?: string; via?: string; label?: string } | null | undefined

// "~315 km / 196 mi · approx. 4h15 drive", the line used on Morocco Boutique Tours.
const toMiles = (km: number) => Math.round(km * 0.621371)
function formatHours(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return h === 0 ? `${m} min` : m === 0 ? `${h}h` : `${h}h${String(m).padStart(2, '0')}`
}
function routeName(d: NonNullable<DriveTime>): string {
  if (d.label) return d.label
  return `${d.from} to ${d.to}${d.via ? ` via ${d.via}` : ''}`
}

function formatDrive(d: DriveTime): string | null {
  if (!d || !d.km || !d.minutes) return null
  return `~${d.km} km / ${toMiles(d.km)} mi · approx. ${formatHours(d.minutes)}${d.mode ? ` (${d.mode})` : ''} drive`
}

type TourFaq = { question: string; answer: string; link?: { text: string; href: string } }

function buildTourFaqs(tour: any, included: string[] = []): TourFaq[] {
  const destinationNames = (tour.destinations || []).map((d: any) => d?.city).filter(Boolean).join(', ')
  const isSaharaTour = (tour.destinations || []).some((d: any) =>
    /merzouga|zagora|sahara|erg chebbi|erg chigaga/i.test(d?.city || '')
  )

  const faqs: TourFaq[] = [
    {
      question: `How many days is the ${tour.title}?`,
      answer: destinationNames
        ? `This tour runs for ${tour.duration || 0} days, covering ${destinationNames}.`
        : `This tour runs for ${tour.duration || 0} days.`,
    },
  ]
  // Answer from the itinerary's own Inclusions list (the same items shown on the
  // page), never from the amenity tags, which are themes rather than inclusions.
  const includedItems = included.map((t) => t.replace(/\s+/g, ' ').trim().replace(/[.;:,\s]+$/, '')).filter(Boolean)
  if (includedItems.length) {
    faqs.push({
      question: "What's included in this tour?",
      answer: `The tour price includes: ${includedItems.join('; ')}. Flights, travel insurance and personal expenses are not included. Ask us if you want anything confirmed before you book.`,
    })
  }
  faqs.push(
    {
      question: 'Do I need a visa to visit Morocco?',
      answer:
        'Many nationalities, including the US, Canada, UK and most EU countries, can enter Morocco visa-free for tourist stays of up to 90 days. Requirements vary, so confirm what applies to you before booking.',
    },
    {
      question: 'How fit do I need to be for this tour?',
      answer:
        'Most of our tours suit travellers with a reasonable level of general fitness — expect walking on uneven terrain, some early starts, and on Sahara itineraries a camel trek. Tell us about any concerns when you inquire.',
    },
    {
      question: 'Can this itinerary be customised?',
      answer:
        'Yes. This itinerary can be adapted to your travel dates, pace and interests — use the inquiry form on this page to tell us what you would like to change.',
    },
    {
      question: 'Is this a private tour?',
      answer:
        'Yes. Every Escorted Morocco Tours trip is private: the vehicle, driver guide and itinerary are for you and the people you travel with, whether that is a couple, a family or friends. We do not run shared departures and never add other travellers. Prices are per person based on 2 travellers; ask us for a quote for your own party size.',
    }
  )
  const drives = (tour.driveTimes || [])
    .map((d: DriveTime, i: number) => (d && d.km && !d.mode ? { ...d, day: i + 1 } : null))
    .filter(Boolean) as any[]
  if (drives.length) {
    const totalKm = drives.reduce((a, d) => a + d.km, 0)
    const longest = drives.reduce((a, d) => (d.minutes > a.minutes ? d : a), drives[0])
    faqs.push({
      question: 'How long are the drives on this tour?',
      answer: `The tour covers about ${totalKm.toLocaleString('en-US')} km (${toMiles(totalKm).toLocaleString('en-US')} miles) of driving over ${drives.length} ${drives.length === 1 ? 'day' : 'days'}. The longest is Day ${longest.day}, ${routeName(longest)}: about ${longest.km} km (${toMiles(longest.km)} miles), roughly ${formatHours(longest.minutes)} of driving before stops for sightseeing, photos and meals. You travel in a private air-conditioned vehicle and can ask your driver to stop whenever you like.`,
    })
  }
  if (isSaharaTour) {
    faqs.push({
      question: 'What should I pack for the Sahara portion of this tour?',
      answer:
        'Layered clothing for big day-to-night temperature swings, sun protection, a scarf for sand and wind, and closed shoes for the camel trek are the essentials.',
      link: { text: 'See our full desert packing list.', href: '/blog/what-to-pack-sahara-desert-tour' },
    })
  }
  return faqs
}

function tourDetails({ tour, destinations, relatedTours }: any) {
  // Inline CMS body images fall back to the page title when Sanity has no alt.
  const bodyComponents = React.useMemo(() => createBodyComponents(tour?.title || ''), [tour?.title])
  const [isError, setIsError] = useState<boolean | null>(null)
  const [errorMessage, setErrorMessage] = useState('')
  const [sending, setSending] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>()
  const startedAt = useRef(0)
  // Earliest selectable travel date; set after mount so the static HTML never goes stale.
  const [today, setToday] = useState<string>()
  useEffect(() => {
    startedAt.current = Date.now()
    const d = new Date()
    setToday(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`)
  }, [])
  // Itinerary days are all expanded by default; clicking a day toggles just that day.
  const [closedDays, setClosedDays] = useState<Set<number>>(new Set())
  const toggleDay = (i: number) =>
    setClosedDays((prev) => {
      const next = new Set(prev)
      next.has(i) ? next.delete(i) : next.add(i)
      return next
    })
  const [openFaq, setOpenFaq] = useState<number | null>(null)

  const onSubmit: SubmitHandler<FormValues> = async (data, e: any) => {
    e.preventDefault()
    setSending(true)
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          subject: `Inquiry: ${tour.title}`,
          elapsedMs: Date.now() - startedAt.current,
        }),
      })
      const json = await res.json().catch(() => ({}))
      setErrorMessage(res.ok ? '' : json?.message || '')
      setIsError(!res.ok)
    } catch {
      setErrorMessage('')
      setIsError(true)
    } finally {
      setSending(false)
    }
  }

  const route = getTourRoute(tour)
  const price = tourPrice(tour)
  const dests = (tour.destinations || []).filter((d: any) => d?.city)
  const parsed = parseTourBody(tour.body)
  const totalDriveKm = (tour.driveTimes || []).reduce((a: number, d: DriveTime) => a + (d && d.km && !d.mode ? d.km : 0), 0)
  const tourFaqs = buildTourFaqs(
    tour,
    parsed.included.length ? parsed.included : findIncludedList(tour.body)
  )

  const breadcrumbSchema = createBreadcrumbSchema([
    { name: 'Home', url: '/' },
    { name: 'Tours', url: '/tours' },
    { name: tour.title, url: `/tours/${tour.slug.current}` },
  ])
  const combinedSchema = {
    '@context': 'https://schema.org',
    '@graph': [breadcrumbSchema, createTourSchema(tour), createFAQSchema(tourFaqs)],
  }

  const facts = [
    { icon: 'fa-clock-o', label: 'Duration', value: `${tour.duration || 0} days` },
    { icon: 'fa-user', label: 'Tour type', value: 'Private tour' },
    { icon: 'fa-map-marker', label: 'Route', value: route.label || 'Morocco' },
    { icon: 'fa-calendar', label: 'Availability', value: 'Year-round' },
    ...(price
      ? [{ icon: 'fa-tag', label: 'Price from', value: `${price.perPerson} per person (${price.total} for ${price.travellers})` }]
      : []),
  ]

  return (
    <>
      <SEO
        title={tour.seotitle || tour.title}
        description={tour.seodescription || tour.heroparagraph || tour.title}
        keywords={tour.seokeywords || 'Morocco tours, Morocco travel, escorted tours Morocco, guided tours'}
        image={tour.mainImage ? urlFor(tour.mainImage).url()! : undefined}
        type="website"
        schema={combinedSchema}
      />

      <PageHero
        title={tour.title}
        tag={tour.herotag || 'Morocco tour'}
        p=""
        img={tour.coverImage ? urlFor(tour.coverImage).url()! : urlFor(tour.mainImage).url()!}
      />

      {/* Quick facts bar */}
      <div className="tourx-facts">
        <div className="container">
          <ul>
            {facts.map((f) => (
              <li key={f.label}>
                <span className={`fa ${f.icon}`} aria-hidden="true" />
                <span className="tourx-facts__label">{f.label}</span>
                <span className="tourx-facts__value">{f.value}</span>
              </li>
            ))}
            <li className="tourx-facts__rating">
              <a href={TRIPADVISOR_URL} target="_blank" rel="noopener noreferrer">
                <span className="fa fa-tripadvisor" aria-hidden="true" />{' '}
                {TRIPADVISOR_RATING} from {TRIPADVISOR_REVIEW_COUNT} reviews on TripAdvisor
              </a>
            </li>
          </ul>
        </div>
      </div>

      <section className="ftco-section tourx">
        <div className="container">
          <div className="row">
            {/* MAIN */}
            <div className="col-lg-8 tourx__main">
              <img src={urlFor(tour.mainImage).url()!} alt={tour.title} className="tourx__hero-img" />

              <div className="tourx-block">
                <h2>Tour overview</h2>
                {parsed.overview.length > 0 ? (
                  <PortableText value={parsed.overview} components={bodyComponents} />
                ) : (
                  <p>{tour.heroparagraph || tour.seodescription}</p>
                )}
                {tour.amenities?.length > 0 && (
                  <ul className="tourx-chips">
                    {tour.amenities.map((a: any) => a?.title && <li key={a.slug?.current || a.title}>{a.title}</li>)}
                  </ul>
                )}
              </div>

              {/* Itinerary */}
              <div className="tourx-block">
                <h2>Day-by-day itinerary</h2>
                {parsed.structured ? (
                  <div className="tourx-acc">
                    {parsed.days.map((day, i) => {
                      const isOpen = !closedDays.has(i)
                      return (
                        <div key={i} className={`tourx-acc__item${isOpen ? ' is-open' : ''}`}>
                          <button
                            type="button"
                            className="tourx-acc__head"
                            aria-expanded={isOpen}
                            onClick={() => toggleDay(i)}
                          >
                            <span className="tourx-acc__num">{String(i + 1).padStart(2, '0')}</span>
                            <span className="tourx-acc__title">{day.title.replace(/^day\s*\d+\s*:?\s*/i, '')}</span>
                            <span className="tourx-acc__toggle" aria-hidden="true" />
                          </button>
                          <div className="tourx-acc__body">
                            {(() => {
                              // Same format as Morocco Boutique Tours: one plain line inside the
                              // day, after the description and before the overnight line.
                              const drive = formatDrive(tour.driveTimes?.[i])
                              if (!drive) return <PortableText value={day.content} components={bodyComponents} />
                              const cut = day.content.findIndex((b: any) =>
                                /^\s*(overnight|inclusions?\s*:?\s*$|what.?s included\s*:?\s*$)/i.test((b?.children || []).map((c: any) => c?.text || '').join(''))
                              )
                              const at = cut === -1 ? day.content.length : cut
                              return (
                                <>
                                  <PortableText value={day.content.slice(0, at)} components={bodyComponents} />
                                  <p className="tourx-drive">
                                    <span className="fa fa-car" aria-hidden="true" /> {drive}
                                  </p>
                                  {at < day.content.length && (
                                    <PortableText value={day.content.slice(at)} components={bodyComponents} />
                                  )}
                                </>
                              )
                            })()}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <div className="tour-itinerrary">
                    <PortableText value={tour.body} components={bodyComponents} />
                  </div>
                )}
              </div>

              {/* Driving times by day */}
              {(tour.driveTimes || []).some((d: DriveTime) => d && d.km) && (
                <div className="tourx-block">
                  <h2>Driving times by day</h2>
                  <table className="tourx-table tourx-drives">
                    <thead>
                      <tr><th scope="col">Day</th><th scope="col">Route</th><th scope="col">Distance</th><th scope="col">Driving time</th></tr>
                    </thead>
                    <tbody>
                      {(tour.driveTimes as DriveTime[]).map((d, i) =>
                        d && d.km ? (
                          <tr key={i}>
                            <th scope="row">Day {i + 1}</th>
                            <td>{routeName(d)}</td>
                            <td>{d.km} km / {toMiles(d.km)} mi</td>
                            <td>approx. {formatHours(d.minutes)}{d.mode ? ` (${d.mode})` : ''}</td>
                          </tr>
                        ) : null
                      )}
                    </tbody>
                  </table>
                  <p className="tourx-note">Distances are approximate road distances. Driving times are without stops for sightseeing, photos and meals.</p>
                </div>
              )}

              {/* Travel guides for this tour (hub links) */}
              <div className="tourx-block">
                <h2>Plan your trip</h2>
                <ul className="guide__links">
                  <li><a href="/best-time-to-visit-morocco">Best time to visit Morocco: month by month weather</a></li>
                  {(tour.driveTimes || []).some(
                    (d: DriveTime) =>
                      d && ((d.from === 'Marrakech' && (d.to === 'Merzouga' || d.to === 'Dades Valley')) ||
                        (d.to === 'Marrakech' && (d.from === 'Merzouga' || d.from === 'Dades Valley')))
                  ) && (
                    <li><a href="/marrakech-to-merzouga">Marrakech to Merzouga: route, distance and driving times</a></li>
                  )}
                  {(tour.driveTimes || []).some((d: DriveTime) => d && (d.to === 'Merzouga' || d.from === 'Merzouga')) && (
                    <li><a href="/merzouga-luxury-desert-camps">Our luxury desert camps in Merzouga: tents with en suite bathroom, heating and air conditioning</a></li>
                  )}
                  {dests.some((d: any) => /^(fes|meknes|rabat|chefchaouen|tangier)/i.test((d?.city || '').trim())) && (
                    <li><a href="/imperial-cities-of-morocco">Imperial cities of Morocco and the north: Fes, Meknes, Rabat, Chefchaouen and Tangier</a></li>
                  )}
                </ul>
              </div>

              {/* Included / Excluded */}
              {(parsed.included.length > 0 || parsed.excluded.length > 0) && (
                <div className="tourx-block">
                  <h2>What&apos;s included</h2>
                  <div className="tourx-inex">
                    <div>
                      <h3><span className="fa fa-check-circle" aria-hidden="true" /> Included</h3>
                      <ul className="tourx-inex__yes">
                        {parsed.included.map((x, i) => <li key={i}>{x}</li>)}
                      </ul>
                    </div>
                    <div>
                      <h3><span className="fa fa-times-circle" aria-hidden="true" /> Not included</h3>
                      <ul className="tourx-inex__no">
                        {parsed.excluded.map((x, i) => <li key={i}>{x}</li>)}
                      </ul>
                    </div>
                  </div>
                  {parsed.notes.length > 0 && (
                    <p className="tourx-note">
                      <strong>Good to know:</strong> {parsed.notes.join(' ')}
                    </p>
                  )}
                </div>
              )}

              {/* At a glance */}
              <div className="tourx-block">
                <h2>Tour at a glance</h2>
                <table className="tourx-table">
                  <tbody>
                    <tr><th>Duration</th><td>{tour.duration || 0} days</td></tr>
                    {price && (
                      <tr><th>Price from</th><td>{price.perPerson} per person, based on {price.travellers} travellers sharing a double room ({price.total} total for {price.travellers})</td></tr>
                    )}
                    {route.start && <tr><th>Starts</th><td>{route.start}</td></tr>}
                    {route.end && <tr><th>Ends</th><td>{route.end}{route.roundTrip ? ' (round trip)' : ''}</td></tr>}
                    <tr><th>Tour type</th><td>Private tour, only you and your travelling companions</td></tr>
                    {totalDriveKm > 0 && (
                      <tr><th>Total driving</th><td>about {totalDriveKm.toLocaleString('en-US')} km / {toMiles(totalDriveKm).toLocaleString('en-US')} mi</td></tr>
                    )}
                    <tr><th>Transport</th><td>Private air-conditioned vehicle</td></tr>
                    <tr><th>Languages</th><td>English, French, Spanish, Arabic</td></tr>
                    <tr><th>Availability</th><td>Year-round, on your dates</td></tr>
                  </tbody>
                </table>
              </div>

              {/* Destinations */}
              {dests.length > 0 && (
                <div className="tourx-block">
                  <h2>Destinations on this tour</h2>
                  <div className="tourx-dests">
                    {dests.map((d: any) =>
                      d?.slug?.current ? (
                        <a key={d.slug.current} href={`/destinations/${d.slug.current}`} className="tourx-dest-chip">
                          <span className="fa fa-map-marker" aria-hidden="true" /> {d.city}
                        </a>
                      ) : null
                    )}
                  </div>
                </div>
              )}

              {/* FAQ */}
              <div className="tourx-block">
                <h2>Frequently asked questions</h2>
                <div className="tourx-faq">
                  {tourFaqs.map((faq, i) => {
                    const isOpen = openFaq === i
                    return (
                      <div key={faq.question} className={`tourx-faq__item${isOpen ? ' is-open' : ''}`}>
                        <button
                          type="button"
                          className="tourx-faq__q"
                          aria-expanded={isOpen}
                          onClick={() => setOpenFaq(isOpen ? null : i)}
                        >
                          <span>{faq.question}</span>
                          <span className="tourx-faq__toggle" aria-hidden="true" />
                        </button>
                        <div className="tourx-faq__a">
                          <p>
                            {faq.answer}{' '}
                            {faq.link && <a href={faq.link.href}>{faq.link.text}</a>}
                          </p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* STICKY INQUIRY */}
            <div className="col-lg-4">
              <div className="tourx-inquiry">
                <h3>Plan this trip</h3>
                <p className="tourx-inquiry__sub">
                  No payment required. We reply within 24 hours.
                </p>
                <form onSubmit={handleSubmit(onSubmit)} noValidate>
                  <label htmlFor="tf-name">
                    Your name <span className="form-req" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="tf-name"
                    type="text"
                    placeholder="Jane Doe"
                    autoComplete="name"
                    className={errors.name ? 'is-invalid' : undefined}
                    aria-required="true"
                    aria-invalid={errors.name ? 'true' : 'false'}
                    aria-describedby={errors.name ? 'tf-name-err' : undefined}
                    {...register('name', {
                      required: 'Please enter your name.',
                      validate: (v) => (v || '').trim().length > 0 || 'Please enter your name.',
                    })}
                  />
                  {errors.name && (
                    <p id="tf-name-err" className="form-err" role="alert">
                      {errors.name.message}
                    </p>
                  )}
                  <label htmlFor="tf-email">
                    Email <span className="form-req" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="tf-email"
                    type="email"
                    inputMode="email"
                    placeholder="you@email.com"
                    autoComplete="email"
                    className={errors.email ? 'is-invalid' : undefined}
                    aria-required="true"
                    aria-invalid={errors.email ? 'true' : 'false'}
                    aria-describedby={errors.email ? 'tf-email-err' : undefined}
                    {...register('email', {
                      required: 'Please enter your email so we can reply to you.',
                      pattern: { value: EMAIL_PATTERN, message: 'Please check your email address. It looks incomplete.' },
                    })}
                  />
                  {errors.email && (
                    <p id="tf-email-err" className="form-err" role="alert">
                      {errors.email.message}
                    </p>
                  )}
                  <label>Arrival date</label>
                  <input type="date" min={today} {...register('arrivalDate')} />
                  <label>Departure date</label>
                  <input type="date" min={today} {...register('departureDate')} />
                  <input type="number" placeholder="Number of travellers" min={1} max={40} {...register('travelers')} />
                  <textarea rows={4} placeholder="Anything you'd like to change or ask? (optional)" {...register('message')} />
                  {/* Spam trap: hidden from people, often filled in by bots. */}
                  <div aria-hidden="true" style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}>
                    <label htmlFor="tf-website">Leave this field empty</label>
                    <input id="tf-website" type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
                  </div>
                  {isError === false && (
                    <div className="tourx-inquiry__ok">
                      <strong>Thank you!</strong> Your message has been sent. We&apos;ll reply within 24 hours.
                    </div>
                  )}
                  {isError === true && (
                    <div className="tourx-inquiry__err">
                      {errorMessage || 'Something went wrong. Please try again.'} You can also email{' '}
                      <a href="mailto:info@escortedmoroccotours.com">info@escortedmoroccotours.com</a>.
                    </div>
                  )}
                  <button type="submit" className="btn btn-primary" disabled={sending}>
                    {sending ? 'Sending…' : 'Send inquiry →'}
                  </button>
                </form>
                <a href={`${WHATSAPP}?text=${encodeURIComponent(`Hi, I'd like to inquire about the "${tour.title}" tour.`)}`}
                   target="_blank" rel="noopener noreferrer" className="tourx-inquiry__wa">
                  <span className="fa fa-whatsapp" aria-hidden="true" /> Chat on WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* WhatsApp CTA */}
      <section className="tourx-cta">
        <div className="container">
          <h2>Questions about this tour?</h2>
          <p>Message our team on WhatsApp — quick answers, no obligation.</p>
          <a href={`${WHATSAPP}?text=${encodeURIComponent(`Hi, I have a question about the "${tour.title}" tour.`)}`}
             target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
            <span className="fa fa-whatsapp" aria-hidden="true" /> Chat with us
          </a>
        </div>
      </section>

      {/* Related */}
      {relatedTours?.length > 0 && (
        <section className="ftco-section">
          <div className="container">
            <div className="row justify-content-center text-center">
              <div className="col-lg-8 heading-section">
                <span className="subheading">You might also like</span>
                <h2 className="mb-2">Similar Morocco tours</h2>
              </div>
            </div>
            <div className="row tcard-grid">
              {relatedTours.filter((t: any) => t?.slug?.current).slice(0, 3).map((t: any, i: number) => (
                <div key={t._id || i} className="col-md-6 col-lg-4 d-flex ftco-animate">
                  <TourCard tour={t} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  )
}

export async function getStaticPaths() {
  const tours = await sanityClient.fetch(`*[_type == 'tour']{ slug { current } }`)
  return {
    paths: tours.map((t: any) => ({ params: { slug: t.slug.current } })),
    fallback: 'blocking',
  }
}

export const getStaticProps: GetStaticProps = async ({ params }) => {
  const query = `
  *[_type == 'tour' && slug.current == $slug][0]{
      _id, _createdAt, seotitle, seodescription, seokeywords, herotag, heroparagraph,
      title, duration, priceFrom, priceCurrency, priceTravellers, priceEstimated, driveTimes, slug, mainImage, coverImage,
      "amenities": amenities[]->{ _createdAt, slug, title, icon },
      "destinations": destinations[]->{ _createdAt, city, slug, title },
      body,
     "related": *[_type == "tour" && _id != ^._id && count(categories[@._ref in ^.^.categories[]._ref]) > 0] | order(duration asc)[0..4] {
        _id, _createdAt, title, duration, priceFrom, priceCurrency, priceTravellers, driveTimes, slug, herotag, seodescription, mainImage,
        "destinations": destinations[]->{ city, slug }
      }
    }
  `
  const query2 = `
  *[_type == 'destination'] | order(city asc)[0..9]{
      _id, _createdAt, title, "count": count(*[_type == "tour" && references(^._id)]), slug, city
    }
  `
  const tour = await sanityClient.fetch(query, { slug: params?.slug })
  if (!tour) return { notFound: true }
  const destinations = await sanityClient.fetch(query2)

  return {
    props: { tour, destinations, relatedTours: tour.related || [] },
    revalidate: 10,
  }
}

export default tourDetails
