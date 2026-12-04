import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getWhatsAppUrl } from "@/lib/utils";
import {
  JourneyHero,
  JourneyOverview,
  JourneyItinerary,
  JourneyInclusions,
  JourneySidebar,
  JourneyFaq,
} from "@/components/journeys";
import { getJourneys, getJourneyBySlug, getSiteSettings } from "@/lib/payload-data";
import { buildBreadcrumbJsonLd, buildPageMetadata, getSiteUrl, toAbsoluteUrl } from "@/lib/seo";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug } = await params;
  const journey = await getJourneyBySlug(slug);

  if (!journey) {
    return {
      title: "Journey Not Found",
      robots: { index: false, follow: false },
    };
  }

  const customTitle = (journey as any).seo?.title?.trim();
  const title = customTitle || journey.title;
  const description = (journey as any).seo?.description || journey.excerpt;
  const ogImage = (journey as any).seo?.ogImage || journey.coverImage;

  return buildPageMetadata({
    title,
    description,
    path: `/tours/${slug}`,
    ogImage,
    ogImageAlt: journey.alt,
    absoluteTitle: Boolean(customTitle),
    noIndex: Boolean((journey as any).seo?.noIndex),
  });
}

export async function generateStaticParams() {
  const journeys = await getJourneys();
  return journeys.map((j) => ({ slug: j.slug }));
}

export default async function JourneyDetailPage({
  params,
}: {
  params: Params;
}) {
  const { slug } = await params;
  const [journey, siteSettings] = await Promise.all([
    getJourneyBySlug(slug),
    getSiteSettings(),
  ]);

  if (!journey) {
    notFound();
  }

  const whatsappNumber =
    siteSettings?.contact?.whatsappNumber ||
    process.env.PUBLIC_WHATSAPP_NUMBER ||
    "94703247929";

  const whatsappUrl = getWhatsAppUrl(
    whatsappNumber,
    `Hello, I'm interested in the "${journey.title}" journey. Could you provide more information?`
  );

  const siteUrl = getSiteUrl();
  const tourUrl = `${siteUrl}/tours/${slug}`;

  const touristTripJsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: journey.title,
    description: journey.excerpt,
    touristType:
      journey.categories && journey.categories.length > 0
        ? journey.categories.map((c: string) => c.replace(/-/g, " "))
        : "Cultural Heritage & Private Tours",
    itinerary: journey.itinerary.map((day: any) => ({
      "@type": "Event",
      name: `Day ${day.day}: ${day.title}`,
      description: day.description,
      location: {
        "@type": "Place",
        name: day.locations || "Sri Lanka",
      },
    })),
    provider: {
      "@type": "TravelAgency",
      "@id": `${siteUrl}/#organization`,
      name: "Anthony Holidays",
      url: siteUrl,
    },
    url: tourUrl,
    image: toAbsoluteUrl(journey.coverImage, siteUrl),
    inLanguage: "en",
    offers: {
      "@type": "Offer",
      url: tourUrl,
      availability: "https://schema.org/InStock",
      ...(journey.pricing?.priceFrom
        ? {
            price: journey.pricing.priceFrom,
            priceCurrency: journey.pricing.currency || "USD",
          }
        : {}),
      itemOffered: {
        "@type": "TouristTrip",
        name: journey.title,
      },
    },
  };

  const breadcrumbJsonLd = buildBreadcrumbJsonLd(
    [
      { name: "Home", path: "/" },
      { name: "Tour Packages", path: "/tours" },
      { name: journey.title, path: `/tours/${slug}` },
    ],
    siteUrl
  );

  const faqJsonLd =
    journey.faqs && journey.faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: journey.faqs.map((faq: { question: string; answer: string }) => ({
            "@type": "Question",
            name: faq.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: faq.answer,
            },
          })),
        }
      : null;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(touristTripJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      )}

      {/* Journey Hero */}
      <JourneyHero
        title={journey.title}
        coverImage={journey.coverImage}
        alt={journey.alt}
        duration={journey.duration}
        destinations={journey.destinations}
      />

      {/* Main Content & Sticky Booking Sidebar */}
      <div className="section-padding bg-offwhite">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-16">
            {/* Main Content (2 Columns) */}
            <div className="lg:col-span-2">
              <JourneyOverview
                description={journey.description}
                gallery={journey.gallery}
              />

              <JourneyItinerary itinerary={journey.itinerary} />

              <JourneyInclusions
                inclusions={journey.inclusions}
                exclusions={journey.exclusions}
                includedSites={(journey as any).includedSites}
                optionalSites={(journey as any).optionalSites}
                accommodationDetails={(journey as any).accommodationDetails}
                transportDetails={(journey as any).transportDetails}
                guideDetails={(journey as any).guideDetails}
                insuranceInfo={(journey as any).insuranceInfo}
                visaInfo={(journey as any).visaInfo}
                airTicketInfo={(journey as any).airTicketInfo}
              />

              {journey.travelInfo && (
                <div className="bg-cream p-8 mb-14 border border-sand/50">
                  <h2 className="font-serif text-2xl text-charcoal mb-4 font-normal">
                    Important Travel Information
                  </h2>
                  <p className="text-sm text-stone leading-relaxed">
                    {journey.travelInfo}
                  </p>
                </div>
              )}

              <JourneyFaq faqs={journey.faqs} />
            </div>

            {/* Sidebar (1 Column) */}
            <JourneySidebar
              journeyTitle={journey.title}
              journeySlug={journey.slug}
              duration={journey.duration}
              destinations={journey.destinations}
              whatsappUrl={whatsappUrl}
              pricing={journey.pricing}
            />
          </div>
        </div>
      </div>
    </>
  );
}
