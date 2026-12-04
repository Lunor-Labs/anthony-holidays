import type { Metadata } from 'next'

export const DEFAULT_SITE_URL = 'https://www.anthonyholidays.com'
export const DEFAULT_LOCAL_URL = 'http://localhost:3000'
export const DEFAULT_SITE_NAME = 'Anthony Holidays'
export const DEFAULT_OG_IMAGE = '/images/gallery/dawn-over-the-citadel.jpg'

/**
 * Returns the canonical site origin without a trailing slash.
 * Normalizes bare apex domain (anthonyholidays.com) to www.anthonyholidays.com
 * because Vercel permanently redirects apex traffic to www.
 */
export function getSiteUrl(): string {
  const fallback =
    process.env.NODE_ENV === 'production' ? DEFAULT_SITE_URL : DEFAULT_LOCAL_URL
  const raw = (process.env.FRONTEND_URL || fallback).trim()

  try {
    const parsed = new URL(raw)
    if (parsed.hostname === 'anthonyholidays.com') {
      parsed.hostname = 'www.anthonyholidays.com'
      parsed.protocol = 'https:'
    }
    const cleanPath = parsed.pathname.replace(/\/+$/, '')
    return `${parsed.origin}${cleanPath}`
  } catch {
    return fallback
  }
}

/**
 * True when running on a non-production Vercel preview or dev subdomain
 * that should never be indexed by search engines.
 */
export function isPreviewDeployment(): boolean {
  if (process.env.VERCEL_ENV === 'preview') return true
  const siteUrl = getSiteUrl()
  return siteUrl.includes('dev.anthonyholidays.com') || siteUrl.endsWith('.vercel.app')
}

/**
 * Converts a relative asset/page path or URL into an absolute canonical URL.
 */
export function toAbsoluteUrl(pathOrUrl: string, siteUrl: string = getSiteUrl()): string {
  if (!pathOrUrl) return siteUrl
  if (pathOrUrl.startsWith('http://') || pathOrUrl.startsWith('https://')) {
    try {
      const parsed = new URL(pathOrUrl)
      if (parsed.hostname === 'anthonyholidays.com') {
        parsed.hostname = 'www.anthonyholidays.com'
        parsed.protocol = 'https:'
      }
      return parsed.toString()
    } catch {
      return pathOrUrl
    }
  }
  const normalizedPath = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`
  return `${siteUrl}${normalizedPath}`
}

/**
 * Normalizes a route path for canonical URLs and sitemap entries.
 */
export function getCanonicalPath(path: string): string {
  if (!path || path === '/') return '/'
  const withLeadingSlash = path.startsWith('/') ? path : `/${path}`
  return withLeadingSlash.replace(/\/+$/, '') || '/'
}

interface PageMetadataOptions {
  title: string
  description: string
  path: string
  ogImage?: string
  ogImageAlt?: string
  ogType?: 'website' | 'article' | 'profile'
  absoluteTitle?: boolean
  noIndex?: boolean
  siteName?: string
}

/**
 * Builds consistent Next.js Metadata with self-referencing canonical,
 * OpenGraph URL/images, Twitter card, and safe robots inheritance.
 */
export function buildPageMetadata({
  title,
  description,
  path,
  ogImage = DEFAULT_OG_IMAGE,
  ogImageAlt,
  ogType = 'website',
  absoluteTitle = false,
  noIndex = false,
  siteName = DEFAULT_SITE_NAME,
}: PageMetadataOptions): Metadata {
  const canonicalPath = getCanonicalPath(path)
  const fullTitle =
    absoluteTitle || title.includes(siteName) ? title : `${title} - ${siteName}`

  const metadata: Metadata = {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title: fullTitle,
      description,
      url: canonicalPath,
      siteName,
      locale: 'en_GB',
      type: ogType,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: ogImageAlt || fullTitle,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [ogImage],
    },
  }

  if (noIndex) {
    metadata.robots = { index: false, follow: false }
  }

  return metadata
}

export interface BreadcrumbJsonLdItem {
  name: string
  path: string
}

/**
 * Builds schema.org BreadcrumbList JSON-LD for structured search breadcrumbs.
 */
export function buildBreadcrumbJsonLd(
  items: BreadcrumbJsonLdItem[],
  siteUrl: string = getSiteUrl(),
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.path === '/' ? `${siteUrl}/` : `${siteUrl}${getCanonicalPath(item.path)}`,
    })),
  }
}
