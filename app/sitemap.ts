import { MetadataRoute } from 'next'

// Import the exact same array of cities you created in the locations page
import { targetCities } from './locations/[city]/page'

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://www.harishadesigners.com' // Replace if your domain is different

  // Core website pages
  const coreRoutes = [
    { url: baseUrl, lastModified: new Date(), changeFrequency: 'daily' as const, priority: 1 },
    { url: `${baseUrl}/women`, lastModified: new Date(), changeFrequency: 'weekly' as const, priority: 0.9 },
    { url: `${baseUrl}/men`, lastModified: new Date(), changeFrequency: 'weekly' as const, priority: 0.9 },
    { url: `${baseUrl}/kids`, lastModified: new Date(), changeFrequency: 'weekly' as const, priority: 0.9 },
    { url: `${baseUrl}/designer`, lastModified: new Date(), changeFrequency: 'weekly' as const, priority: 0.8 },
    { url: `${baseUrl}/studio`, lastModified: new Date(), changeFrequency: 'monthly' as const, priority: 0.8 },
  ];

  // Dynamically generate the sitemap entries for all 50 cities
  const locationRoutes = targetCities.map((city) => ({
    url: `${baseUrl}/locations/${city}`,
    lastModified: new Date(),
    changeFrequency: 'monthly' as const,
    priority: 0.7, 
  }));

  return [...coreRoutes, ...locationRoutes];
}