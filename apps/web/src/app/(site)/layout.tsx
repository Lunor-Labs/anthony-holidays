import type { Metadata } from 'next'
import Script from 'next/script'
import { Cinzel, Montserrat } from 'next/font/google'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { WhatsAppButton } from '@/components/layout/WhatsAppButton'
import { ScrollToTop } from '@/components/layout/ScrollToTop'
import { ReviewsWidget } from '@/components/layout/ReviewsWidget'
import { SmoothScrollProvider } from '@/components/ui/SmoothScrollProvider'
import { CustomCursor } from '@/components/ui/CustomCursor'
import { getSiteSettings, getMediaUrl } from '@/lib/payload-data'
import { DEFAULT_OG_IMAGE, getSiteUrl, isPreviewDeployment, toAbsoluteUrl } from '@/lib/seo'
import '@/app/globals.css'

const cinzel = Cinzel({
  subsets: ['latin'],
  variable: '--font-cinzel',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
})

const montserrat = Montserrat({
  subsets: ['latin'],
  variable: '--font-montserrat',
  display: 'swap',
  weight: ['300', '400', '500', '600', '700'],
})

export async function generateMetadata(): Promise<Metadata> {
  const siteSettings = await getSiteSettings()
  const siteUrl = getSiteUrl()
  const isPreview = isPreviewDeployment()

  const title =
    siteSettings?.seo?.defaultTitle ||
    'Anthony Holidays - Expert-Led Sri Lanka Journeys'
  const description =
    siteSettings?.seo?.defaultDescription ||
    'Discover Sri Lanka with Anthony Holidays - led by licensed national tourist guide lecturers. Tailor-made journeys, private tours, and authentic travel experiences across the island.'

  const ogImageUrl = siteSettings?.seo?.defaultOgImage
    ? getMediaUrl(siteSettings.seo.defaultOgImage)
    : DEFAULT_OG_IMAGE

  return {
    title: {
      template: '%s - Anthony Holidays',
      default: title,
    },
    description,
    metadataBase: new URL(siteUrl),
    verification: {
      google: siteSettings?.seo?.googleSiteVerification || 'google2f657798ac4c1731',
      other: {
        'msvalidate.01': '3E50C61F50295EE28A49C17B7E5948C4',
      },
    },
    openGraph: {
      title,
      description,
      siteName: siteSettings?.companyName || 'Anthony Holidays',
      type: 'website',
      locale: 'en_GB',
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImageUrl],
    },
    robots: isPreview
      ? {
          index: false,
          follow: false,
        }
      : {
          index: true,
          follow: true,
        },
    icons: {
      icon: [
        { url: '/icon.svg', type: 'image/svg+xml' },
      ],
      apple: [
        { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
      ],
    },
  }
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const siteSettings = await getSiteSettings()
  const siteUrl = getSiteUrl()
  const logoUrl = siteSettings?.logo ? getMediaUrl(siteSettings.logo, '') : undefined

  const rawAddress =
    siteSettings?.contact?.address ||
    '63 Mile Post, Thiranagama, Hikkaduwa, Sri Lanka'
  const addressParts = rawAddress
    .split(',')
    .map((part: string) => part.trim())
    .filter(Boolean)
  const nonCountryParts =
    addressParts.length > 1 &&
    /^sri\s*lanka$/i.test(addressParts[addressParts.length - 1])
      ? addressParts.slice(0, -1)
      : addressParts
  const addressLocality = nonCountryParts[nonCountryParts.length - 1]

  const organizationJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TravelAgency',
    '@id': `${siteUrl}/#organization`,
    name: siteSettings?.companyName || 'Anthony Holidays',
    description:
      siteSettings?.tagline ||
      'Sri Lankan destination management company led by Licensed National Tourist Guide Lecturers. Expert-led private tours and tailor-made journeys.',
    url: siteUrl,
    ...(logoUrl ? { logo: toAbsoluteUrl(logoUrl, siteUrl) } : {}),
    telephone: siteSettings?.contact?.phone || '+94 70 324 7929',
    email: siteSettings?.contact?.email || 'anthonyholidaysdmc@gmail.com',
    address: {
      '@type': 'PostalAddress',
      streetAddress: rawAddress,
      ...(addressLocality ? { addressLocality } : {}),
      addressCountry: 'LK',
    },
    sameAs: [
      siteSettings?.socialLinks?.facebook,
      siteSettings?.socialLinks?.instagram,
      siteSettings?.socialLinks?.tiktok,
      siteSettings?.socialLinks?.youtube,
      siteSettings?.socialLinks?.twitter,
      siteSettings?.socialLinks?.tripadvisor,
    ].filter(Boolean),
    founder: {
      '@type': 'Person',
      name: 'Anthony',
      jobTitle: 'Licensed National Tourist Guide Lecturer',
    },
    areaServed: {
      '@type': 'Country',
      name: 'Sri Lanka',
    },
    knowsAbout: [
      'Sri Lanka Travel',
      'Cultural Tourism',
      'Wildlife Tourism',
      'Eco Tourism',
    ],
  }

  return (
    <html
      lang="en"
      className={`${cinzel.variable} ${montserrat.variable}`}
      data-scroll-behavior="smooth"
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd),
          }}
        />
      </head>
      <body>
        <CustomCursor />
        <SmoothScrollProvider>
          <Header
            companyName={siteSettings?.companyName}
            logoText={siteSettings?.logoText}
            logoUrl={logoUrl}
          />
          <main id="main-content" tabIndex={-1}>
            {children}
          </main>
          <Footer siteSettings={siteSettings} logoUrl={logoUrl} />
          <WhatsAppButton
            whatsappNumber={siteSettings?.contact?.whatsappNumber}
            companyName={siteSettings?.companyName}
          />
          <ScrollToTop />
          <ReviewsWidget />
        </SmoothScrollProvider>
        {siteSettings?.seo?.googleAnalyticsId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${siteSettings.seo.googleAnalyticsId}`}
              strategy="afterInteractive"
            />
            <Script id="google-analytics" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${siteSettings.seo.googleAnalyticsId}');
              `}
            </Script>
          </>
        )}
        {process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY && (
          <Script
            src={`https://www.google.com/recaptcha/api.js?render=${process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY}`}
            strategy="afterInteractive"
          />
        )}
      </body>
    </html>
  )
}
