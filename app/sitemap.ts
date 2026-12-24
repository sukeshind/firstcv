import type { MetadataRoute } from 'next';
import { getSiteUrl } from '@/config/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();
  const routes = [
    '',
    '/build',
    '/dashboard',
    '/pricing',
    '/about',
    '/contact',
    '/terms',
    '/privacy',
    '/refund',
    '/cookies',
  ];
  return routes.map((route) => ({
    url: `${siteUrl}${route}`,
    changeFrequency: route === '' ? 'weekly' : 'monthly',
    priority: route === '' ? 1 : route === '/build' ? 0.9 : 0.6,
  }));
}
