/**
 * Product catalogue — the single source of truth for names and prices.
 * The order API (api/order.ts) imports this same file and recalculates every
 * total on the server, so prices cannot be changed from the browser.
 * Keep this file free of browser-only code.
 */

export type CategorySlug = 'succulents' | 'cacti' | 'foliage' | 'flowering' | 'bonsai' | 'indoor'

export interface Category {
  slug: CategorySlug
  name: string
  blurb: string
  image: string
}

export interface Product {
  id: string
  name: string
  price: number
  category: CategorySlug
  short: string
  description: string
  image: string
  details: string[]
  inStock: boolean
  featured: boolean
  bestSeller: boolean
  /** ISO date the plant was added — used for "New Arrivals" and newest sorting. */
  addedAt: string
}

/** Unsplash photo id → optimised, cropped URL. */
export function photo(id: string, w: number, h = w): string {
  return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&h=${h}&q=75`
}

export const CATEGORIES: Category[] = [
  { slug: 'succulents', name: 'Succulents', blurb: 'Easy & hardy', image: '1485955900006-10f4d324d411' },
  { slug: 'cacti', name: 'Cacti', blurb: 'Low-care & sunny', image: '1485841890310-6a055c88698a' },
  { slug: 'foliage', name: 'Foliage Plants', blurb: 'Lush leafy greens', image: '1491147334573-44cbb4602074' },
  { slug: 'flowering', name: 'Flowering Plants', blurb: 'Blooms in a pot', image: '1593691509543-c55fb32d8de5' },
  { slug: 'bonsai', name: 'Bonsai', blurb: 'Living miniatures', image: '1512428813834-c702c7702b78' },
  { slug: 'indoor', name: 'Indoor Trees', blurb: 'Statement greenery', image: '1545241047-6083a3684587' },
]

export const PRODUCTS: Product[] = [
  {
    id: 'zebra-haworthia',
    name: 'Zebra Haworthia',
    price: 95_000,
    category: 'succulents',
    short: 'A striped, architectural succulent in a pastel ceramic pot.',
    description:
      'A compact Haworthia fasciata with bold white stripes, potted in a soft mint-green ceramic. Almost impossible to kill — perfect for a desk, shelf or sunny windowsill.',
    image: '1485955900006-10f4d324d411',
    details: ['Haworthia fasciata', 'Ceramic pot ⌀ 9 cm', 'Bright, indirect light', 'Water every 2–3 weeks'],
    inStock: true,
    featured: true,
    bestSeller: true,
    addedAt: '2026-08-21',
  },
  {
    id: 'mini-cactus-trio',
    name: 'Mini Cactus Trio',
    price: 120_000,
    category: 'cacti',
    short: 'Three little cacti in matching white pots.',
    description:
      'A trio of hand-picked mini cacti in crisp white ceramic pots. A cheerful, low-maintenance set that brings a little desert charm to any corner.',
    image: '1485841890310-6a055c88698a',
    details: ['3 mini cacti', 'White ceramic pots ⌀ 6 cm', 'Full sun', 'Water once a month'],
    inStock: true,
    featured: true,
    bestSeller: true,
    addedAt: '2026-09-02',
  },
  {
    id: 'flowering-cactus',
    name: 'Flowering Cactus',
    price: 130_000,
    category: 'cacti',
    short: 'A round cactus crowned with a bright bloom.',
    description:
      'A plump Mammillaria cactus topped with a vivid pink flower, potted in a clean white ceramic. All the easy care of a cactus, with a pop of colour.',
    image: '1509937528035-ad76254b0356',
    details: ['Mammillaria in bloom', 'Ceramic pot ⌀ 10 cm', 'Bright light', 'Low-water, easy care'],
    inStock: true,
    featured: true,
    bestSeller: false,
    addedAt: '2026-10-11',
  },
  {
    id: 'calathea-orbifolia',
    name: 'Calathea Orbifolia',
    price: 210_000,
    category: 'foliage',
    short: 'Large round leaves with silver-striped patterning.',
    description:
      'The showstopping Calathea orbifolia, with broad leaves painted in silvery-green stripes. A humidity-loving beauty that folds its leaves gently at night.',
    image: '1491147334573-44cbb4602074',
    details: ['Calathea orbifolia', 'Nursery pot ⌀ 14 cm', 'Medium, indirect light', 'Loves humidity'],
    inStock: true,
    featured: true,
    bestSeller: false,
    addedAt: '2026-11-15',
  },
  {
    id: 'snake-plant',
    name: 'Snake Plant',
    price: 160_000,
    category: 'foliage',
    short: 'Upright, air-purifying leaves — nearly unkillable.',
    description:
      'A classic Sansevieria with tall, variegated leaves in a white ceramic pot. It purifies the air, tolerates neglect and thrives in almost any light.',
    image: '1611211232932-da3113c5b960',
    details: ['Sansevieria trifasciata', 'White pot ⌀ 12 cm', 'Any light, very hardy', 'Water every 2–3 weeks'],
    inStock: true,
    featured: true,
    bestSeller: true,
    addedAt: '2026-11-20',
  },
  {
    id: 'peace-lily',
    name: 'Peace Lily',
    price: 180_000,
    category: 'flowering',
    short: 'Glossy green leaves and elegant white blooms.',
    description:
      'A graceful Spathiphyllum with deep green foliage and pure white spathes. It flowers indoors, cleans the air and tells you when it needs a drink.',
    image: '1593691509543-c55fb32d8de5',
    details: ['Spathiphyllum', 'Decorative pot ⌀ 14 cm', 'Low to medium light', 'Blooms white spathes'],
    inStock: true,
    featured: true,
    bestSeller: true,
    addedAt: '2026-10-30',
  },
  {
    id: 'ginseng-bonsai',
    name: 'Ginseng Ficus Bonsai',
    price: 420_000,
    category: 'bonsai',
    short: 'A sculptural ginseng ficus in a glazed bonsai pot.',
    description:
      'A living miniature tree — Ficus microcarpa with its characteristic thick, root-like trunk, potted in a glazed ceramic bonsai dish. Forgiving and rewarding to shape.',
    image: '1512428813834-c702c7702b78',
    details: ['Ficus microcarpa ginseng', 'Glazed bonsai pot', 'Bright, indirect light', '≈ 30 cm incl. pot'],
    inStock: true,
    featured: true,
    bestSeller: false,
    addedAt: '2026-09-15',
  },
  {
    id: 'monstera-deliciosa',
    name: 'Monstera Deliciosa',
    price: 280_000,
    category: 'indoor',
    short: 'The iconic split-leaf plant for a bright corner.',
    description:
      'The famous Swiss cheese plant, with large glossy leaves that split as they grow. Potted and ready to become the green centrepiece of any room.',
    image: '1545241047-6083a3684587',
    details: ['Monstera deliciosa', 'Ceramic pot ⌀ 17 cm', 'Bright, indirect light', 'Height ≈ 60 cm'],
    inStock: true,
    featured: true,
    bestSeller: true,
    addedAt: '2026-11-25',
  },
]

export const productById = new Map(PRODUCTS.map((p) => [p.id, p]))
export const categoryBySlug = new Map(CATEGORIES.map((c) => [c.slug, c]))

/** Delivery fee for a given subtotal, shared by client and server. */
export function deliveryFeeFor(subtotal: number, freeFrom: number, fee: number): number {
  return subtotal === 0 || subtotal >= freeFrom ? 0 : fee
}
