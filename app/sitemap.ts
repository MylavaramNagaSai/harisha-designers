import { MetadataRoute } from 'next'

// Import the exact same array of cities you created in the locations page
import { targetCities } from './locations/[city]/page'

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://www.harishadesigners.com'

  // 1. Core Static Pages
  const coreRoutes = [
    { url: baseUrl, lastModified: new Date(), changeFrequency: 'daily' as const, priority: 1.0 },
    { url: `${baseUrl}/book-consult`, lastModified: new Date(), changeFrequency: 'monthly' as const, priority: 0.9 },
  ];

  // 2. Dynamic Department Pages (Added 'accessories' here)
  const departments = ['women', 'men', 'kids', 'designer', 'accessories', 'studio'];
  const departmentRoutes = departments.map((dept) => ({
    url: `${baseUrl}/${dept}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.9,
  }));

  // 3. Dynamic City Location Pages
  const locationRoutes = targetCities.map((city) => ({
    url: `${baseUrl}/locations/${city}`,
    lastModified: new Date(),
    changeFrequency: 'monthly' as const,
    priority: 0.7, 
  }));

  // 4. Combine them all into one massive sitemap for Google!
  return [...coreRoutes, ...departmentRoutes, ...locationRoutes];
}