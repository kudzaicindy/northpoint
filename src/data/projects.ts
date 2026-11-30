import type { Category, Project } from '../types';

type ProjectSeed = Omit<Project, 'gallery'>;

const SEEDS: readonly ProjectSeed[] = [
  {
    slug: 'house-mokoena',
    name: 'House Mokoena',
    category: 'residential',
    service: 'Architectural Design | 3D Design | Site Supervision',
    period: '2024',
    image: 'house-mokoena.jpg',
    description:
      'A family home organised around light and a courtyard of mature trees. Timber cladding softens a strict black volume, while a cantilevered upper floor shades the glazing below.',
  },
  {
    slug: 'villa-nandoni',
    name: 'Villa Nandoni',
    category: 'residential',
    service: 'Architectural Design | 3D Design',
    period: '2023',
    image: 'villa-nandoni.jpg',
    description:
      'A sculptural white villa of stacked cubes, stepped to catch breezes and frame the garden. Thick walls and deep reveals keep the interior cool without mechanical help.',
  },
  {
    slug: 'minerva-offices',
    name: 'Minerva Offices',
    category: 'commercial',
    service: 'Architectural Design | Interior Architecture',
    period: '2024',
    image: 'minerva-offices.jpg',
    description:
      'A glazed headquarters for a growing professional firm. Floor plates were pushed to the edges to give every desk daylight, with shaded terraces on the northern face.',
  },
  {
    slug: 'ridgeview-apartments',
    name: 'Ridgeview Apartments',
    category: 'residential',
    service: 'Architectural Design | Documentation | Approvals',
    period: '2022',
    image: 'ridgeview-apartments.jpg',
    description:
      'A three-storey apartment building where every unit opens onto a deep, shaded balcony. Steel V-columns and stone-clad piers give the facade its rhythm, with parking and a landscaped sculpture court at the entrance.',
  },
  {
    slug: 'house-phalane',
    name: 'House Phalane',
    category: 'residential',
    service: 'Architectural Design | Site Supervision',
    period: '2023',
    image: 'house-phalane.jpg',
    description:
      'A contemporary home that opens fully to its landscaped garden. Simple materials, a calm palette and a carefully proportioned roofline give it a quiet presence on the street.',
  },
  {
    slug: 'arcade-retail',
    name: 'Arcade Retail Hub',
    category: 'commercial',
    service: 'Architectural Design | Interior Architecture',
    period: '2022',
    image: 'arcade-retail.jpg',
    description:
      'A retail hub whose angular form makes it a landmark on a busy intersection. Shopfronts, signage zones and circulation were designed together so the building reads as one gesture.',
  },
];

/** Gallery files follow the `<slug>-1.jpg … <slug>-3.jpg` naming convention. */
export const PROJECTS: readonly Project[] = SEEDS.map((seed) => ({
  ...seed,
  gallery: [1, 2, 3].map((n) => `${seed.slug}-${n}.jpg`) as unknown as Project['gallery'],
}));

export const CATEGORY_LABELS: Record<Category | 'all', string> = {
  all: 'All',
  residential: 'Residential',
  commercial: 'Commercial',
};

export function findProject(slug: string | null): { project: Project; next: Project } {
  const index = Math.max(0, PROJECTS.findIndex((p) => p.slug === slug));
  const project = PROJECTS[index] as Project;
  const next = PROJECTS[(index + 1) % PROJECTS.length] as Project;
  return { project, next };
}
