import type { MetadataRoute } from 'next';
import { getCategories, getFacets, getProducts } from '@/lib/api';
import { SITE_URL } from '@/lib/media';
import { GENDER_LANDING_PATHS, TAG_LANDING_PATHS } from '@/lib/seo';
import type { Gender, Product } from '@/lib/types';

export const dynamic = 'force-dynamic';

/** La API entrega hasta 100 productos por página: se recorren todas para que no quede ninguno afuera */
async function allProducts(): Promise<Product[]> {
  const first = await getProducts({ pageSize: 100 });
  const rest = await Promise.all(Array.from({ length: Math.max(0, Math.min(first.pages, 50) - 1) }, (_, i) => getProducts({ pageSize: 100, page: i + 2 })));
  const seen = new Set<string>();
  return [first, ...rest].flatMap((p) => p.items).filter((p) => (seen.has(p.slug) ? false : (seen.add(p.slug), true)));
}

const has = async (q: Parameters<typeof getProducts>[0]) => (await getProducts({ ...q, pageSize: 1 })).total > 0;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, products, facets, decants, promos, news, tags, genders] = await Promise.all([
    getCategories(),
    allProducts(),
    getFacets(),
    has({ decant: true }),
    has({ promo: true }),
    has({ isNew: true }),
    Promise.all(TAG_LANDING_PATHS.map((t) => has({ category: t.category, tag: t.tag }))),
    Promise.all(GENDER_LANDING_PATHS.map((g) => has({ category: 'perfumeria', gender: g.gender as Gender }))),
  ]);
  const now = new Date();
  // landings del catálogo: solo las que tienen productos (misma regla que catalogSeo)
  const landings = [
    ...(decants ? ['/catalogo?decant=true'] : []),
    ...(promos ? ['/catalogo?promo=true'] : []),
    ...(news ? ['/catalogo?isNew=true'] : []),
    ...TAG_LANDING_PATHS.filter((_, i) => tags[i]).map((t) => t.path),
    ...GENDER_LANDING_PATHS.filter((_, i) => genders[i]).map((g) => g.path),
    ...facets.brands.filter((b) => b.count > 0).map((b) => `/catalogo?brand=${b.slug}`),
  ];
  return [
    { url: SITE_URL, lastModified: now, changeFrequency: 'daily', priority: 1 },
    { url: `${SITE_URL}/farmacia`, lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${SITE_URL}/catalogo`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_URL}/obras-sociales`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    ...categories.filter((c) => c.productCount > 0).map((c) => ({ url: `${SITE_URL}/catalogo/${c.slug}`, lastModified: now, changeFrequency: 'weekly' as const, priority: 0.8 })),
    ...landings.map((path) => ({ url: `${SITE_URL}${path}`, lastModified: now, changeFrequency: 'weekly' as const, priority: 0.7 })),
    ...products.map((p) => ({ url: `${SITE_URL}/producto/${p.slug}`, lastModified: new Date(p.updatedAt), changeFrequency: 'weekly' as const, priority: 0.6 })),
  ];
}
