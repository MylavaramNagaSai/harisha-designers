import { MetadataRoute } from 'next'
 
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      // Keeps Google out of your private dashboards!
      disallow: ['/admin/', '/collab/', '/account/'], 
    },
    sitemap: 'https://www.harishadesigners.com/sitemap.xml',
  }
}