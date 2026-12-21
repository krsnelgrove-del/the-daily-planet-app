import type { Post } from '@/hooks/useDatabase'

/** A post shaped like your MongoDB documents after JSON serialisation. Override any field per test. */
export function makePost(overrides: Partial<Post> = {}): Post {
  return {
    _id: '6b24b4066a0de75f1b2751a6',
    id: 'news-0001',
    title: 'Federal Reserve Holds Interest Rates Steady Heading Into the New Year',
    meta_description: 'Policymakers signaled patience as inflation data continues to cool across most sectors.',
    content:
      'Policymakers signaled patience as inflation data continues to cool across most sectors. ' +
      'Officials said future decisions will depend on incoming employment and price data.',
    url: 'https://example.com/news/us-fed-holds-rates-steady',
    published_at: '2026-12-17T21:30:00.000Z',
    fetched_at: '2026-12-17T22:00:00.000Z',
    datatype: 'news',
    language: 'en',
    country: ['US'],
    category: ['business', 'politics'],
    keyword: ['federal reserve', 'interest rates', 'inflation'],
    creator: ['Dana Whitfield'],
    duplicate: false,
    media: { image_url: 'https://picsum.photos/seed/post1/800/450', video_url: null },
    source: {
      name: 'Sample Wire',
      url: 'https://samplewire.example.com',
      icon_url: 'https://samplewire.example.com/favicon.ico',
      priority: 1,
    },
    location: { lat: 40.7, lon: -74, precision: 'country' },
    ...overrides,
  }
}
