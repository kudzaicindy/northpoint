import type { Category, Project, ProjectJourney } from '../types';

type ProjectSeed = Omit<Project, 'journey'>;

const SEEDS: readonly ProjectSeed[] = [
  {
    slug: 'turf-warehouse',
    name: 'Turf Warehouse',
    category: 'commercial',
    service: 'Architectural Design',
    location: 'Harare',
    status: 'Under Construction',
    image: 'turf-warehouse.jpg',
    description:
      'An agile building that is multi-faceted, it is a warehouse that has offices on the first floor to house the administrative arm of the company. The building combines the fundamentals of office and industrial design to come up with a hybrid building that showcases both these facets. The facade for the administrative arm showcases modern architectural principles through the use of glass and recessed surfaces. The warehouse arm takes use of portal frames to make a functional industrial area. This building when completed will show a flexible approach to industrial and office design.',
  },
  {
    slug: 'nash-paints-hq',
    name: 'Nash Paints HQ',
    category: 'commercial',
    service: 'Architectural Design',
    location: 'Graniteside, Harare',
    status: 'Complete',
    image: 'nash-paints-hq.jpg',
    description:
      'The project provided a facelift to the architectural fabric of Graniteside industrial area. The Nash Paints Headquarters set a precedence in the industrial area on how to facelift an existing building and give it elements that transcended it into modern times.',
  },
  {
    slug: 'arlington-residence',
    name: 'Arlington Private Residence',
    category: 'residential',
    service: 'Architectural Design',
    location: 'Harare',
    status: 'Complete',
    image: 'arlington-residence.jpg',
    description:
      'The aim of the design was to achieve a modern family home. The house inspired by the H plan allows the setup to be split into two wings and the center of the house allows the merger of space in the interior. The exterior architectural build allows light in whilst the use of white and timber cladding allows the house to have an array of saturated colors.',
  },
  {
    slug: 'nash-furnishers',
    name: 'Nash Furnishers',
    category: 'commercial',
    service: 'Architectural Design',
    location: 'Simon Mazorodze, Harare',
    status: 'Under Construction',
    image: 'nash-furnishers.jpg',
    description:
      'Located along Simon Mazorodze, this building is set to become a part of the architectural fabric that welcomes people who are coming from the South of the capital. The main purpose of the building is to be a showroom for furniture hence the facades have a huge composition of glass. The showroom will be showcasing the catalog furniture that will be in stock hence the necessity for high volumes of light. The facade, however, is also punctuated by grey solid elements which give the showroom some character.',
  },
  {
    slug: 'borrowdale-residence',
    name: 'Borrowdale Private Residence',
    category: 'residential',
    service: 'Architectural Design',
    location: 'Borrowdale, Harare',
    status: 'Complete',
    image: 'borrowdale-residence.jpg',
    description:
      'Located in the lustrous residential suburb of Borrowdale the Mutarisi residence is the epitome of design elegance. Built on top of a hill, the house presented a design challenge that we managed to tackle successfully. Sitting on 10000 square metres of land, the house has a combination of indoor and outdoor spaces that interact with each other well. The lounges tend to open up into the outdoor spaces giving views of the hill whilst also allowing for the easy hosting of functions.',
  },
  {
    slug: 'chisi-mall',
    name: 'Chisi Mall',
    category: 'commercial',
    service: 'Architectural Design',
    location: 'Chisipite, Harare',
    status: 'Under Construction',
    image: 'chisi-mall.jpg',
    description:
      'The mall is located in close proximity to the Chisipite shops. It is set to redefine and reinvigorate the urban space of Chisipite Shopping center. Equipped with state-of-the-art architectural elements, it pushes the bounds of architectural design in Harare. The mall is set to reserve space for the flea market in one wing and the other wing is set to accommodate traditional shops and restaurants.',
  },
];

function journeyFor(slug: string): ProjectJourney {
  return {
    plan: `${slug}-plan.svg`,
    model: `${slug}-3d.jpg`,
    outcome: `${slug}-outcome.jpg`,
  };
}

export const PROJECTS: readonly Project[] = SEEDS.map((seed) => ({
  ...seed,
  journey: journeyFor(seed.slug),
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
