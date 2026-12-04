import { MetadataRoute } from 'next'
import { getSiteUrl, isPreviewDeployment } from '@/lib/seo'

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getSiteUrl()

  if (isPreviewDeployment()) {
    return {
      rules: [
        {
          userAgent: '*',
          disallow: '/',
        },
      ],
    }
  }

  // Dev/preview hosts stay crawlable so search engines can see the noindex
  // tag and drop already-indexed pages; they just don't advertise a sitemap.
  if (process.env.ALLOW_INDEXING !== 'true') {
    return {
      rules: [{ userAgent: '*', allow: '/' }],
    }
  }

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/api/'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  }
}
