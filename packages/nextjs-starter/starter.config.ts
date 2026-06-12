export const starterConfig = {
  name: 'Headless WP Kit',
  description:
    'Monorepo toolkit — Go bridge, Next.js starter, and WordPress companion plugin with WPGraphQL, ISR, RTL, and dark mode.',
  author: {
    name: 'Midas Moradi',
    url: 'https://github.com/midasmoradi',
  },
  links: {
    github: 'https://github.com/midasmoradi/headless-wp-kit',
    docs: 'https://github.com/midasmoradi/headless-wp-kit#readme',
  },
  features: [
    'Go Bridge API',
    'WPGraphQL + ACF',
    'Next.js 14 App Router',
    'SSG / ISR + webhooks',
    'RTL + dark mode',
    'Docker Compose',
  ],
} as const;
