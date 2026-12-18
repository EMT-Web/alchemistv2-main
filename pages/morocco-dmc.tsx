import React, { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { useForm, SubmitHandler } from 'react-hook-form'
import PageHero from '../components/PageHero'
import SEO, { createBreadcrumbSchema, createFAQSchema } from '../components/SEO'

// Partner page for travel agencies, tour operators, host agencies and advisor
// networks looking for a licensed ground operator (DMC) in Morocco.
// Net rates are deliberately NOT published here: agencies request them through the form.

const SITE_URL = 'https://www.escortedmoroccotours.com'
const PAGE_PATH = '/morocco-dmc'
const EMAIL = 'info@escortedmoroccotours.com'
const WHATSAPP = 'https://wa.me/212623668013'
const PHONE = '+212623668013'
const DMC_PROFILE = '/agents/EMT_DMC_Profile_2026_2027.pdf'
// Same rule as the server check in helpers/sendInquiry.ts.
const EMAIL_PATTERN = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/

const STATS = [
  { value: '2018', label: 'Operating since' },
  { value: '2', label: 'Offices: Marrakech and Zagora' },
  { value: '100%', label: 'Private, tailor made trips' },
  { value: 'Licensed', label: 'Moroccan tour operator' },
]

const SERVICES = [
  {
    icon: 'fa fa-map-o',
    title: 'Private tours and custom itineraries',
    text: 'Imperial cities, the Atlas, the kasbah valleys, the Sahara and the coast, from short desert trips to full grand tours, built around your brief.',
  },
  {
    icon: 'fa fa-plane',
    title: 'Ground handling and transfers',
    text: 'Airport transfers, private transfers between cities, and every reservation on the ground handled by one team.',
  },
  {
    icon: 'fa fa-car',
    title: 'Private vehicles with driver guides',
    text: 'Air conditioned Toyota Land Cruiser 4x4 or Ford Tourneo, with English speaking driver guides from the Sahara region.',
  },
  {
    icon: 'fa fa-university',
    title: 'Licensed local city guides',
    text: 'Expert guides for the medinas of Marrakech, Fes and beyond, booked to your clients’ interests and pace.',
  },
  {
    icon: 'fa fa-moon-o',
    title: 'Quality desert camps',
    text: 'Comfortable camps in Merzouga and Erg Chigaga, with heating and air conditioning in the tents.',
  },
  {
    icon: 'fa fa-bed',
    title: 'Handpicked Riads and hotels',
    text: 'Boutique Riads, kasbahs and five star hotels in comfort or luxury tiers, with every dietary requirement handled.',
  },
]

const REASONS = [
  {
    icon: 'fa fa-certificate',
    title: 'Fully licensed and registered',
    text: 'Escorted Morocco Tours SARLAU is a fully licensed Moroccan tour operator, locally owned and registered in Morocco. Tourism license TT/20837/2018, ICE 003967997000096, RC 4865.',
  },
  {
    icon: 'fa fa-tags',
    title: 'Net rates for agents',
    text: 'Clear net rates on every private itinerary, so you set your own markup and keep full control of pricing. Rates are shared with partner agencies on request.',
  },
  {
    icon: 'fa fa-file-text-o',
    title: 'Proposals under your brand',
    text: 'Fast, detailed, photo led proposals with a day by day itinerary that your advisors can present to clients in their own name.',
  },
  {
    icon: 'fa fa-users',
    title: 'A truly local team',
    text: 'Our drivers, guides and desert teams come from Zagora and the Sahara region. We live where the trips happen and run them with our own people.',
  },
  {
    icon: 'fa fa-life-ring',
    title: 'One contact, in country support',
    text: 'One contact for your team before travel, and support for your clients from arrival to departure.',
  },
  {
    icon: 'fa fa-calendar',
    title: 'Strong in every season',
    text: 'Winter Sahara trips, New Year in the dunes of Merzouga, spring and autumn grand tours, and cooler Atlas and coast routes in summer.',
  },
]

const STEPS = [
  { n: '01', icon: 'fa fa-comments-o', title: 'Your brief', text: 'Send dates, number of travellers, travel style and budget.' },
  { n: '02', icon: 'fa fa-map-o', title: 'Our proposal', text: 'We reply with a day by day itinerary and a net price.' },
  { n: '03', icon: 'fa fa-check', title: 'Confirmation', text: 'Confirm with a deposit by bank transfer, PayPal or secure payment link.' },
  { n: '04', icon: 'fa fa-suitcase', title: 'Bookings', text: 'We reserve every Riad, camp and guide and send final trip notes.' },
  { n: '05', icon: 'fa fa-road', title: 'On the road', text: 'Your clients travel with our team, and we look after them throughout.' },
]

const PARTNERS = [
  'Travel agencies',
  'Tour operators',
  'Host agencies and advisor networks',
  'Independent travel advisors',
]

const FAQS = [
  {
    question: 'What is a DMC in Morocco?',
    answer:
      'A destination management company (DMC) is the local ground operator that plans and runs the trip in the country for a travel agency or tour operator: vehicles, drivers, guides, Riads, hotels, desert camps and in country support. Escorted Morocco Tours works as that local partner for agencies selling Morocco.',
  },
  {
    question: 'Is Escorted Morocco Tours a licensed tour operator?',
    answer:
      'Yes. Escorted Morocco Tours SARLAU is a fully licensed Moroccan tour operator, founded in 2018, with offices in Zagora and Marrakech. Our tourism license is TT/20837/2018, and our company registration is ICE 003967997000096, RC 4865.',
  },
  {
    question: 'Do you offer net rates to travel agencies?',
    answer:
      'Yes. Partner agencies receive net rates on every private itinerary and set their own selling price. Send a partner inquiry and we will share our current net rates with you.',
  },
  {
    question: 'Can our advisors present your proposals under our own brand?',
    answer:
      'Yes. Our photo led, day by day proposals are made so your advisors can present them to clients in their own name.',
  },
  {
    question: 'Which parts of Morocco do you cover?',
    answer:
      'The whole country: Marrakech, Fes, Casablanca, Rabat, Tangier and Chefchaouen, the High Atlas, Ait Benhaddou and the kasbah valleys, the Sahara at Merzouga and Erg Chigaga, and the coast at Essaouira.',
  },
  {
    question: 'How do agencies pay for bookings?',
    answer:
      'Bookings are confirmed with a deposit by bank transfer, PayPal or a secure payment link. Bank transfers need to reach us at least two weeks before departure.',
  },
]

type FormValues = {
  name: string
  email: string
  agency: string
  businessType: string
  country: string
  agencyWebsite: string
  phone: string
  message: string
  subject: string
  website: string
}

export default function MoroccoDmc() {
  const [isError, setIsError] = useState(null as any)
  const [errorMessage, setErrorMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [openFaq, setOpenFaq] = useState<number | null>(0)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>()
  const startedAt = useRef(0)
  useEffect(() => {
    startedAt.current = Date.now()
  }, [])

  const onSubmit: SubmitHandler<FormValues> = async (data, e: any) => {
    e.preventDefault()
    setSending(true)
    try {
      const res = await fetch('/api/send-contact', {
        method: 'POST',
        headers: {
          Accept: 'application/json, text/plain, */*',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ...data, elapsedMs: Date.now() - startedAt.current }),
      })
      const json = await res.json().catch(() => ({}))
      setErrorMessage(res.ok ? '' : json?.message || '')
      setIsError(!res.ok)
    } catch (err) {
      setErrorMessage('')
      setIsError(true)
    } finally {
      setSending(false)
    }
  }

  const pageUrl = `${SITE_URL}${PAGE_PATH}`
  const breadcrumbSchema = createBreadcrumbSchema([
    { name: 'Home', url: '/' },
    { name: 'Morocco DMC for Travel Agents', url: PAGE_PATH },
  ])
  const webPageSchema = {
    '@type': 'WebPage',
    '@id': `${pageUrl}#webpage`,
    url: pageUrl,
    name: 'Morocco DMC for Travel Agencies and Tour Operators',
    description:
      'Escorted Morocco Tours is a fully licensed Moroccan tour operator and local DMC for travel agencies, tour operators and advisor networks.',
    isPartOf: { '@id': `${SITE_URL}/#website` },
    about: { '@id': `${SITE_URL}/#organization` },
    mainEntity: { '@id': `${pageUrl}#service` },
  }
  const serviceSchema = {
    '@type': 'Service',
    '@id': `${pageUrl}#service`,
    name: 'Morocco DMC and ground handling for travel agencies',
    serviceType: 'Destination management company (DMC)',
    url: pageUrl,
    description:
      'Private tours, custom itineraries, ground handling, transfers, driver guides, licensed city guides, Riads, hotels and desert camps across Morocco, with net rates for partner agencies.',
    provider: { '@id': `${SITE_URL}/#organization` },
    areaServed: { '@type': 'Country', name: 'Morocco' },
    audience: {
      '@type': 'BusinessAudience',
      audienceType: 'Travel agencies, tour operators, host agencies and travel advisors',
    },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'DMC services in Morocco',
      itemListElement: SERVICES.map((s) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: s.title, description: s.text },
      })),
    },
  }
  const combinedSchema = {
    '@context': 'https://schema.org',
    '@graph': [breadcrumbSchema, webPageSchema, serviceSchema, createFAQSchema(FAQS)],
  }

  return (
    <>
      <SEO
        title="Morocco DMC for Travel Agents and Tour Operators"
        description="Licensed Moroccan tour operator and DMC since 2018: private tours, ground handling, transfers, guides and desert camps across Morocco, with net rates for agents."
        keywords="Morocco DMC, DMC Morocco, Morocco ground handler, Morocco destination management company, Morocco tour operator for travel agents, Morocco B2B tours, Morocco net rates"
        schema={combinedSchema}
      />
      <PageHero
        title="Your licensed DMC and ground partner in Morocco"
        tag="For travel agencies"
        p="Private, tailor made journeys across Morocco for travel agencies, tour operators and advisor networks, run by a fully licensed local team from Zagora and Marrakech."
        img="/opt/21b97a43bc01a80f83acc204029f580c03013c6b-1920.webp"
      />

      {/* ------------------------------------------------------------ intro */}
      <section className="ftco-section dmc-intro">
        <div className="container">
          <div className="row align-items-center dmc-intro__row">
            <div className="col-lg-6">
              <div className="heading-section">
                <span className="subheading">Morocco DMC</span>
                <h2 className="mb-3">A local ground operator your clients can rely on</h2>
              </div>
              <p>
                Escorted Morocco Tours is a locally owned, fully licensed Moroccan tour operator, founded in 2018 and
                based in Zagora, in the Sahara region, with a second office in Marrakech. We design and run private,
                tailor made journeys across the whole country for travel agencies, tour operators and their clients.
              </p>
              <p>
                You keep the client relationship. We handle everything on the ground: the itinerary, the vehicle and
                driver guide, city guides, Riads, hotels and desert camps, and support from arrival to departure.
              </p>
              <div className="dmc-intro__cta">
                <a href="#partner-inquiry" className="btn btn-primary py-3 px-4">
                  Become a partner
                </a>
                <a href={DMC_PROFILE} target="_blank" rel="noopener" className="btn btn-outline-primary py-3 px-4">
                  <span className="fa fa-file-pdf-o mr-2" aria-hidden="true" />
                  Download our DMC profile
                </a>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="dmc-intro__media">
                <Image
                  src="/images/hero-bgs/testemo.jpg"
                  alt="Desert camp lit up at dusk in the Moroccan Sahara"
                  width={1280}
                  height={853}
                  sizes="(max-width: 991px) 100vw, 540px"
                  style={{ width: '100%', height: 'auto' }}
                />
              </div>
            </div>
          </div>

          <div className="dmc-stats">
            {STATS.map((s) => (
              <div className="dmc-stats__item" key={s.label}>
                <strong>{s.value}</strong>
                <span>{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- services */}
      <section className="ftco-section dmc-section--soft">
        <div className="container">
          <div className="row justify-content-center text-center">
            <div className="col-lg-8 heading-section">
              <span className="subheading">What we handle</span>
              <h2 className="mb-2">Everything your clients need on the ground</h2>
            </div>
          </div>
          <div className="row dmc-grid">
            {SERVICES.map((s) => (
              <div key={s.title} className="col-lg-4 col-md-6 d-flex">
                <div className="dmc-card">
                  <span className={`dmc-card__icon ${s.icon}`} aria-hidden="true" />
                  <h3 className="dmc-card__title">{s.title}</h3>
                  <p className="dmc-card__text">{s.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ reasons */}
      <section className="ftco-section">
        <div className="container">
          <div className="row justify-content-center text-center">
            <div className="col-lg-8 heading-section">
              <span className="subheading">Why Escorted Morocco Tours</span>
              <h2 className="mb-2">Why agencies choose us as their Morocco DMC</h2>
            </div>
          </div>
          <div className="row dmc-grid">
            {REASONS.map((r) => (
              <div key={r.title} className="col-lg-4 col-md-6 d-flex">
                <div className="dmc-card dmc-card--left">
                  <span className={`dmc-card__icon ${r.icon}`} aria-hidden="true" />
                  <h3 className="dmc-card__title">{r.title}</h3>
                  <p className="dmc-card__text">{r.text}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="dmc-partners">
            <span className="dmc-partners__label">We work with</span>
            <ul>
              {PARTNERS.map((p) => (
                <li key={p}>
                  <span className="fa fa-check" aria-hidden="true" /> {p}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------------- steps */}
      <section className="ftco-section how-section">
        <div className="container">
          <div className="row justify-content-center text-center">
            <div className="col-lg-8 heading-section">
              <span className="subheading">Simple process</span>
              <h2 className="mb-2">How we work together</h2>
            </div>
          </div>
          <div className="dmc-steps how-grid">
            {STEPS.map((s) => (
              <div key={s.n} className="how-card">
                <span className="how-card__num">{s.n}</span>
                <span className={`how-card__icon ${s.icon}`} aria-hidden="true" />
                <h3 className="how-card__title">{s.title}</h3>
                <p className="how-card__text">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- faq */}
      <section className="ftco-section faq-section">
        <div className="container">
          <div className="row justify-content-center text-center">
            <div className="col-lg-8 heading-section">
              <span className="subheading">FAQ</span>
              <h2 className="mb-2">Questions from travel agents</h2>
            </div>
          </div>
          <div className="row justify-content-center">
            <div className="col-lg-9">
              <div className="faq-list">
                {FAQS.map((f, i) => {
                  const isOpen = openFaq === i
                  return (
                    <div key={f.question} className={`faq-item${isOpen ? ' is-open' : ''}`}>
                      <button
                        type="button"
                        className="faq-item__q"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaq(isOpen ? null : i)}
                      >
                        <span>{f.question}</span>
                        <span className="faq-item__toggle" aria-hidden="true" />
                      </button>
                      <div className="faq-item__a">
                        <p>{f.answer}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --------------------------------------------------------------- form */}
      <section className="ftco-section contactx dmc-section--soft" id="partner-inquiry">
        <div className="container">
          <div className="row contactx__row">
            <div className="col-lg-5 contactx__aside">
              <span className="subheading">Partner with us</span>
              <h2>Send a partner inquiry</h2>
              <p>
                Tell us about your agency and the travellers you send to Morocco. We reply within 24 hours and can share our
                current net rates and a sample proposal.
              </p>

              <ul className="contactx__list">
                <li>
                  <span className="contactx__ic fa fa-user" aria-hidden="true" />
                  <div>
                    <strong>Partner contact</strong>
                    Mustafa Oufouta
                  </div>
                </li>
                <li>
                  <span className="contactx__ic fa fa-envelope" aria-hidden="true" />
                  <div>
                    <strong>Email</strong>
                    <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
                  </div>
                </li>
                <li>
                  <span className="contactx__ic fa fa-phone" aria-hidden="true" />
                  <div>
                    <strong>Phone and WhatsApp</strong>
                    <a href={`tel:${PHONE}`}>+212 6 23 66 80 13</a>
                  </div>
                </li>
                <li>
                  <span className="contactx__ic fa fa-map-marker" aria-hidden="true" />
                  <div>
                    <strong>Offices</strong>
                    Zagora and Marrakech, Morocco
                  </div>
                </li>
              </ul>

              <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="btn btn-secondary contactx__wa">
                <span className="fa fa-whatsapp mr-2" aria-hidden="true" /> Message us on WhatsApp
              </a>

              <p className="dmc-legal">
                Escorted Morocco Tours SARLAU, licensed Moroccan tour operator. Tourism license TT/20837/2018 · ICE 003967997000096 · RC 4865.
              </p>
            </div>

            <div className="col-lg-7 contactx__formwrap">
              <form onSubmit={handleSubmit(onSubmit)} className="contactx-form" noValidate>
                <h3>Agency partner inquiry</h3>
                <p className="contactx-form__lead">
                  Only your name and email are required, so we can reply to you.
                </p>

                <div className="contactx-form__row">
                  <div className="form-group">
                    <label htmlFor="pf-name">
                      Your name <span className="form-req" aria-hidden="true">*</span>
                    </label>
                    <input
                      id="pf-name"
                      type="text"
                      className={`form-control${errors.name ? ' is-invalid' : ''}`}
                      placeholder="Jane Doe"
                      autoComplete="name"
                      aria-required="true"
                      aria-invalid={errors.name ? 'true' : 'false'}
                      aria-describedby={errors.name ? 'pf-name-err' : undefined}
                      {...register('name', {
                        required: 'Please enter your name.',
                        validate: (v) => (v || '').trim().length > 0 || 'Please enter your name.',
                      })}
                    />
                    {errors.name && (
                      <p id="pf-name-err" className="form-err" role="alert">
                        {errors.name.message}
                      </p>
                    )}
                  </div>
                  <div className="form-group">
                    <label htmlFor="pf-email">
                      Work email <span className="form-req" aria-hidden="true">*</span>
                    </label>
                    <input
                      id="pf-email"
                      type="email"
                      inputMode="email"
                      className={`form-control${errors.email ? ' is-invalid' : ''}`}
                      placeholder="you@agency.com"
                      autoComplete="email"
                      aria-required="true"
                      aria-invalid={errors.email ? 'true' : 'false'}
                      aria-describedby={errors.email ? 'pf-email-err' : undefined}
                      {...register('email', {
                        required: 'Please enter your email so we can reply to you.',
                        pattern: { value: EMAIL_PATTERN, message: 'Please check your email address. It looks incomplete.' },
                      })}
                    />
                    {errors.email && (
                      <p id="pf-email-err" className="form-err" role="alert">
                        {errors.email.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="contactx-form__row">
                  <div className="form-group">
                    <label htmlFor="pf-agency">Agency or company</label>
                    <input
                      id="pf-agency"
                      type="text"
                      className="form-control"
                      autoComplete="organization"
                      {...register('agency')}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="pf-type">Type of business</label>
                    <select id="pf-type" className="form-control" defaultValue="" {...register('businessType')}>
                      <option value="">Choose one</option>
                      <option>Travel agency</option>
                      <option>Tour operator</option>
                      <option>Host agency or advisor network</option>
                      <option>Independent travel advisor</option>
                      <option>Other</option>
                    </select>
                  </div>
                </div>

                <div className="contactx-form__row">
                  <div className="form-group">
                    <label htmlFor="pf-country">Country</label>
                    <input
                      id="pf-country"
                      type="text"
                      className="form-control"
                      autoComplete="country-name"
                      {...register('country')}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="pf-phone">Phone or WhatsApp</label>
                    <input id="pf-phone" type="tel" className="form-control" autoComplete="tel" {...register('phone')} />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="pf-site">Agency website</label>
                  <input
                    id="pf-site"
                    type="text"
                    inputMode="url"
                    className="form-control"
                    placeholder="www.youragency.com"
                    {...register('agencyWebsite')}
                  />
                </div>

                <input type="hidden" value="Agency Partner Inquiry (Morocco DMC page)" {...register('subject')} />

                {/* Spam trap: hidden from people, often filled in by bots. */}
                <div aria-hidden="true" style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}>
                  <label htmlFor="pf-website">Leave this field empty</label>
                  <input id="pf-website" type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
                </div>

                <div className="form-group">
                  <label htmlFor="pf-message">Message</label>
                  <textarea
                    id="pf-message"
                    cols={30}
                    rows={5}
                    className="form-control"
                    placeholder="Your markets, the kind of Morocco trips your clients ask for, or a current request."
                    {...register('message')}
                  />
                </div>

                {isError === false && (
                  <div className="contactx-form__note contactx-form__note--ok">
                    <strong>Thank you!</strong> Your partner inquiry has been sent. We will reply within 24 hours.
                  </div>
                )}
                {isError === true && (
                  <div className="contactx-form__note contactx-form__note--err">
                    <strong>Something went wrong.</strong>{' '}
                    {errorMessage || 'Please check your details and try again.'} You can also email us directly at{' '}
                    <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
                  </div>
                )}

                <button type="submit" className="btn btn-primary py-3 px-5" disabled={sending}>
                  {sending ? 'Sending…' : 'Send partner inquiry'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
