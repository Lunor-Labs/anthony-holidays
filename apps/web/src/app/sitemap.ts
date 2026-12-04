import { MetadataRoute } from 'next'
import {
  getJourneys,
  getSpecialPackages,
  getJournalPosts,
  getTeamMembers,
} from '@/lib/payload-data'
import { getSiteUrl } from '@/lib/seo'

export const revalidate = 3600

const FALLBACK_JOURNEY_SLUGS = [
  'essence-of-ceylon',
  'tea-trails-ancient-temples',
  'classic-triangle-and-wildlife',
  'heritage-and-southern-coast',
  'grand-sri-lankan-loop',
  'deep-dive-culture-and-nature',
  'ramayana-trail-special',
  'ultimate-pearl-experience',
]

const FALLBACK_SPECIAL_PACKAGE_SLUGS = [
  'hikkaduwa-marine-conservation-surf',
  'southern-sea-turtle-sanctuary-volunteering',
  'essential-island-budget-explorer',
  'knuckles-wilderness-adventure-trek',
  'bespoke-private-island-immersion',
]

function parseLastModified(value?: string | null): Date {
  if (!value) return new Date()
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl()
  const now = new Date()

  const staticRoutes: MetadataRoute.Sitemap = [
    '',
    '/tours',
    '/special-packages',
    '/services',
    '/about',
    '/reviews',
    '/blog',
    '/start-planning',
    '/contact',
    '/privacy-policy',
    '/terms-and-conditions',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: now,
    changeFrequency: 'weekly' as const,
    priority:
      route === ''
        ? 1.0
        : route === '/tours' || route === '/special-packages'
        ? 0.9
        : route === '/privacy-policy' || route === '/terms-and-conditions'
        ? 0.5
        : 0.8,
  }))

  const [cmsJourneys, cmsSpecialPackages, cmsPosts, cmsTeamMembers] =
    await Promise.all([
      getJourneys(),
      getSpecialPackages(),
      getJournalPosts(),
      getTeamMembers(),
    ])

  const journeyEntries: MetadataRoute.Sitemap =
    cmsJourneys.length > 0
      ? cmsJourneys
          .filter((j) => j.slug && !j.seo?.noIndex)
          .map((j) => ({
            url: `${baseUrl}/tours/${j.slug}`,
            lastModified: parseLastModified(j.updatedAt),
            changeFrequency: 'weekly' as const,
            priority: 0.9,
          }))
      : FALLBACK_JOURNEY_SLUGS.map((slug) => ({
          url: `${baseUrl}/tours/${slug}`,
          lastModified: now,
          changeFrequency: 'weekly' as const,
          priority: 0.9,
        }))

  const specialPackageEntries: MetadataRoute.Sitemap =
    cmsSpecialPackages.length > 0
      ? cmsSpecialPackages
          .filter((p) => p.slug && !p.seo?.noIndex)
          .map((p) => ({
            url: `${baseUrl}/special-packages/${p.slug}`,
            lastModified: parseLastModified(p.updatedAt),
            changeFrequency: 'weekly' as const,
            priority: 0.85,
          }))
      : FALLBACK_SPECIAL_PACKAGE_SLUGS.map((slug) => ({
          url: `${baseUrl}/special-packages/${slug}`,
          lastModified: now,
          changeFrequency: 'weekly' as const,
          priority: 0.85,
        }))

  const journalEntries: MetadataRoute.Sitemap = cmsPosts
    .filter((post) => post.slug && !post.seo?.noIndex)
    .map((post) => ({
      url: `${baseUrl}/blog/${post.slug}`,
      lastModified: parseLastModified(post.updatedAt || post.publishedAt),
      changeFrequency: 'monthly' as const,
      priority: 0.75,
    }))

  const teamEntries: MetadataRoute.Sitemap = cmsTeamMembers
    .filter((member) => member.slug)
    .map((member) => ({
      url: `${baseUrl}/team/${member.slug}`,
      lastModified: parseLastModified(member.updatedAt),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    }))

  const seen = new Set<string>()
  return [
    ...staticRoutes,
    ...journeyEntries,
    ...specialPackageEntries,
    ...journalEntries,
    ...teamEntries,
  ].filter((entry) => {
    if (seen.has(entry.url)) return false
    seen.add(entry.url)
    return true
  })
}
