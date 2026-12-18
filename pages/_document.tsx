import Document, { Html, Head, Main, NextScript, DocumentContext } from 'next/document'

class MyDocument extends Document {
  static async getInitialProps(ctx: DocumentContext) {
    const initialProps = await Document.getInitialProps(ctx)
    return { ...initialProps }
  }

  render() {
    return (
      <Html lang="en">
        <Head>
          {/* Charset and IE compatibility */}
          <meta charSet="utf-8" />
          <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
          <meta name="google-site-verification" content="U4a4h0xAJWrZnwGGPHZAddOpKGzuCPmqEoXM9ZWXMA8" />

          {/* Favicon */}
          <link rel="icon" href="/images/fav.png" />
          <link rel="shortcut icon" href="/images/fav.png" />
          <link rel="apple-touch-icon" href="/images/fav.png" />

          {/* Preconnect to external domains */}
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
          <link rel="preconnect" href="https://www.googletagmanager.com" />

          {/* DNS Prefetch */}
          <link rel="dns-prefetch" href="https://fonts.googleapis.com" />
          <link rel="dns-prefetch" href="https://www.google-analytics.com" />

          {/* Theme color */}
          <meta name="theme-color" content="#f15d30" />

          {/* Fonts */}
          <link href="https://fonts.googleapis.com/css?family=Poppins:300,400,500,600,700,800,900&display=swap" rel="stylesheet" />
          <link href="https://fonts.googleapis.com/css?family=Abril+Fatface&display=swap" rel="stylesheet" />

          {/* Critical CSS - blocking (needed for above-the-fold layout). Minified with
              clean-css level:1 (whitespace/comments only, zero rule changes - verified
              2542 rule blocks in, 2542 out) to cut parse/transfer weight safely. */}
          <link rel="stylesheet" href="/css/style.min.css" />
          <link rel="stylesheet" href="/css/perf-fix.css" />
          <link rel="stylesheet" href="/css/redesign.css" />

          {/* Component-specific library CSS (icon fonts, carousel, popup, scroll animations,
              booking-form date/time pickers) - deferred via preload, swapped to a real
              stylesheet by the inline script below once loaded, so they don't block first
              paint. Each has a <noscript> fallback for JS-disabled clients. */}
          {[
            '/css/animate.css',
            '/css/owl.carousel.min.css',
            '/css/owl.theme.default.min.css',
            '/css/magnific-popup.css',
            '/css/bootstrap-datepicker.css',
            '/css/jquery.timepicker.css',
            '/css/flaticon.css',
          ].map((href) => (
            <link key={href} rel="preload" href={href} as="style" />
          ))}
          <script
            dangerouslySetInnerHTML={{
              __html: `(function(){var l=document.querySelectorAll('link[rel="preload"][as="style"]');for(var i=0;i<l.length;i++){l[i].addEventListener('load',function(){this.rel='stylesheet';});}})();`,
            }}
          />
          <noscript>
            <link rel="stylesheet" href="/css/animate.css" />
            <link rel="stylesheet" href="/css/owl.carousel.min.css" />
            <link rel="stylesheet" href="/css/owl.theme.default.min.css" />
            <link rel="stylesheet" href="/css/magnific-popup.css" />
            <link rel="stylesheet" href="/css/bootstrap-datepicker.css" />
            <link rel="stylesheet" href="/css/jquery.timepicker.css" />
            <link rel="stylesheet" href="/css/flaticon.css" />
          </noscript>

          {/* Organization Schema - Global */}
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "TravelAgency",
                "@id": "https://www.escortedmoroccotours.com/#organization",
                "name": "Escorted Morocco Tours",
                "legalName": "Escorted Morocco Tours SARLAU",
                "identifier": {
                  "@type": "PropertyValue",
                  "propertyID": "ICE",
                  "value": "003967997000096"
                },
                "email": "info@escortedmoroccotours.com",
                "url": "https://www.escortedmoroccotours.com",
                "logo": "https://www.escortedmoroccotours.com/images/escorted-morocco-tours.png",
                "image": "https://www.escortedmoroccotours.com/images/escorted-morocco-tours.png",
                "description": "Moroccan tour operator running private tours only: each itinerary is for one traveller, couple, family or party travelling together, with their own vehicle and English speaking driver guide. Routes cover Marrakech, Fes, Casablanca, Tangier, the High Atlas and the Sahara at Merzouga.",
                "telephone": "+212623668013",
                "address": [
                  {
                    "@type": "PostalAddress",
                    "streetAddress": "App 5-L. Elharti. Massira-2",
                    "addressLocality": "Marrakech",
                    "postalCode": "40140",
                    "addressCountry": "MA"
                  },
                  {
                    "@type": "PostalAddress",
                    "streetAddress": "Dr Ait Tajer, Taftechna",
                    "addressLocality": "Zagora",
                    "postalCode": "47900",
                    "addressCountry": "MA"
                  }
                ],
                "contactPoint": {
                  "@type": "ContactPoint",
                  "telephone": "+212623668013",
                  "contactType": "Customer Service",
                  "email": "info@escortedmoroccotours.com",
                  "availableLanguage": ["English", "French", "Arabic", "Spanish"]
                },
                // Entity identity for search and answer engines. The previous
                // TripAdvisor URL (g293734-d26650886) no longer resolves to a
                // listing; the live one with the review history is below.
                "sameAs": [
                  "https://www.tripadvisor.com/Attraction_Review-g293732-d18453425-Reviews-Escorted_Morocco_Tours-Casablanca_Casablanca_Settat.html",
                  "https://web.facebook.com/helloescortedmoroccotours",
                  "https://www.instagram.com/escortedmoroccotours_/"
                ],
                "priceRange": "$$",
                "areaServed": {
                  "@type": "Country",
                  "name": "Morocco"
                },
                "hasOfferCatalog": {
                  "@type": "OfferCatalog",
                  "name": "Morocco Tour Packages",
                  "itemListElement": [
                    {
                      "@type": "OfferCatalog",
                      "name": "Desert Tours",
                      "itemListElement": []
                    },
                    {
                      "@type": "OfferCatalog",
                      "name": "City Tours",
                      "itemListElement": []
                    },
                    {
                      "@type": "OfferCatalog",
                      "name": "Cultural Tours",
                      "itemListElement": []
                    }
                  ]
                }
              })
            }}
          />

          {/* Website Schema */}
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "WebSite",
                "@id": "https://www.escortedmoroccotours.com/#website",
                "name": "Escorted Morocco Tours",
                "url": "https://www.escortedmoroccotours.com",
                "inLanguage": "en",
                // No SearchAction: Google retired the sitelinks search box and
                // /blog-search is noindex.
                "publisher": { "@id": "https://www.escortedmoroccotours.com/#organization" }
              })
            }}
          />
        </Head>
        <body>
          <Main />
          <NextScript />
        </body>
      </Html>
    )
  }
}

export default MyDocument
