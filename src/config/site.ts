const name = 'OlympiadForge';
const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

export const site = {
  name,
  slug,
  tagline: 'Authentic olympiad papers, forged for every grade.',
  description:
    'A static, print-first practice portal for six K–12 mathematics competitions: look-alike mock papers, timed online practice, theory guides, topic drills, and a seeded exam generator.',
  repoBasePath: `/${slug}/`,
  version: '1.0.0',
  edition: '2026 Edition',
  disclaimer:
    `${name} is an independent practice resource. Contest names and formats are referenced for study purposes only; all mock problems are original and are not official contest materials.`,
} as const;

export type SiteConfig = typeof site;
