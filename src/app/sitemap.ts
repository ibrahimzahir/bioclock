import { MetadataRoute } from 'next'
// import { prisma } from '@/lib/prisma' 

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
  
  // Static Routes
  const routes = [
    '',
    '/about',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 1,
  }))

  // Dynamic Routes (Stacks)
  // In real app, fetch all Stacks from DB
  // const stacks = await prisma.stack.findMany({ select: { slug: true, updatedAt: true } });
  
  const mockStacks = [
    { slug: 'ai-engineering', updatedAt: new Date() },
    { slug: 'minimalist-desk', updatedAt: new Date() }
  ];

  const stackRoutes = mockStacks.map((stack) => ({
    url: `${baseUrl}/stack/${stack.slug}`,
    lastModified: stack.updatedAt,
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }))

  return [...routes, ...stackRoutes]
}
