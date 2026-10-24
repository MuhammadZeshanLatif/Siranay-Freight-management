import { services, site } from '@/lib/site';
import { blogPath, fetchLivePosts } from '@/lib/blogPosts';
export const dynamic = 'force-static';

// URLs end in "/" to match the canonical tags (the site exports with trailingSlash: true).
export default async function sitemap(){
  const now = new Date();
  const pages = [
    ['/', 1, 'weekly'], ['/services/', 0.9, 'monthly'], ['/carrier-inquiry/', 0.9, 'monthly'], ['/about/', 0.7, 'monthly'],
    ['/contact/', 0.7, 'monthly'], ['/blog/', 0.8, 'weekly'], ['/privacy-policy/', 0.2, 'yearly'], ['/terms/', 0.2, 'yearly'], ['/disclaimer/', 0.2, 'yearly']
  ];
  const posts = await fetchLivePosts();
  return [
    ...pages.map(([path, priority, changeFrequency]) => ({ url: `${site.url}${path}`, lastModified: now, changeFrequency, priority })),
    ...services.map((s) => ({ url: `${site.url}/services/${s.slug}/`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 })),
    ...posts.map((p) => ({
      url: `${site.url}${blogPath(p.slug)}`,
      lastModified: new Date(p.updatedAt || p.publishedAt),
      changeFrequency: 'monthly',
      priority: 0.7,
      ...(p.image ? { images: [p.image.startsWith('/') ? `${site.url}${p.image}` : p.image] } : {})
    }))
  ];
}
