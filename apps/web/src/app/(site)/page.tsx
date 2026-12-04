import type { Metadata } from 'next'
import {
  getJourneys,
  getSpecialPackages,
  getTestimonials,
  getJournalPosts,
  getServices,
  getSiteSettings,
  getMediaUrl,
} from '@/lib/payload-data'
import { buildPageMetadata, DEFAULT_OG_IMAGE, getSiteUrl } from '@/lib/seo'
import {
  HeroSection,
  IntroSection,
  DiscoverSriLankaSection,
  FeaturedSpecialPackagesSection,
  WhyChooseUsSection,
  ServicesSection,
  TestimonialsSection,
  GallerySection,
  JournalPreviewSection,
  CallToActionSection,
} from '@/components/home'

export async function generateMetadata(): Promise<Metadata> {
  const siteSettings = await getSiteSettings()
  const title =
    siteSettings?.seo?.defaultTitle ||
    'Anthony Holidays - Expert-Led Sri Lanka Journeys'
  const description =
    siteSettings?.seo?.defaultDescription ||
    'Discover the authentic beauty of Sri Lanka with Anthony Holidays. Expert-led private tours crafted by licensed national tourist guide lecturers. Cultural heritage, wildlife, hill country, and coastal escapes.'
  const ogImage = siteSettings?.seo?.defaultOgImage
    ? getMediaUrl(siteSettings.seo.defaultOgImage)
    : DEFAULT_OG_IMAGE

  return buildPageMetadata({
    title,
    description,
    path: '/',
    ogImage,
    ogImageAlt: 'Sri Lanka - Anthony Holidays',
    absoluteTitle: true,
    siteName: siteSettings?.companyName || 'Anthony Holidays',
  })
}

export default async function HomePage() {
  const [allJourneys, allSpecialPackages, allTestimonials, posts, services, siteSettings] =
    await Promise.all([
      getJourneys(),
      getSpecialPackages(),
      getTestimonials(),
      getJournalPosts(),
      getServices(),
      getSiteSettings(),
    ])

  const journeys = allJourneys.filter((j) => j.featured)
  const specialPackages = allSpecialPackages.filter((p) => p.featured)
  const testimonials = allTestimonials.filter((t) => t.featured ?? true)
  const siteUrl = getSiteUrl()

  const websiteJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteSettings?.companyName || 'Anthony Holidays',
    url: `${siteUrl}/`,
    publisher: {
      '@id': `${siteUrl}/#organization`,
    },
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
      />
      <HeroSection />
      <IntroSection />
      <DiscoverSriLankaSection journeys={journeys} />
      <FeaturedSpecialPackagesSection specialPackages={specialPackages} />
      <WhyChooseUsSection />
      <ServicesSection services={services} />
      <TestimonialsSection testimonials={testimonials} />
      <GallerySection />
      <JournalPreviewSection posts={posts} />
      <CallToActionSection />
    </>
  )
}
