import { Benefits } from '@/components/home/benefits';
import { CategoryGrid } from '@/components/home/category-grid';
import { DecantsFeature } from '@/components/home/decants-feature';
import { Hero } from '@/components/home/hero';
import { InstagramGrid } from '@/components/home/instagram-grid';
import { InsurersTeaser } from '@/components/home/insurers-teaser';
import { LocalGuide } from '@/components/home/local-guide';
import { PerfumeShowcase } from '@/components/home/perfume-showcase';
import { VisitSection } from '@/components/home/visit-section';
import { ProductRail } from '@/components/catalog/product-rail';
import { SectionHeading } from '@/components/ui/section-heading';
import { getCategories, getFacets, getHighlights, getInstagram, getInsurers, getProduct, getProducts, getStore } from '@/lib/api';
import { VIDEO_HIGHLIGHT_SLUGS, videoHighlights } from '@/lib/product-videos';
import { SITE_DESCRIPTION, SITE_NAME, TAG_LANDING_PATHS, pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  path: '/',
  title: { absolute: `${SITE_NAME} · Farmacia y perfumería en Villa Gesell` },
  description: SITE_DESCRIPTION,
});

export default async function HomePage() {
  const [store, highlights, categories, ella, el, arabes, decants, nuevos, insurers, posts, facets, ...tagCounts] = await Promise.all([
    getStore(),
    getHighlights(),
    getCategories(),
    getProducts({ category: 'perfumeria', gender: 'FEMENINO', pageSize: 10 }),
    getProducts({ category: 'perfumeria', gender: 'MASCULINO', pageSize: 10 }),
    getProducts({ category: 'perfumeria', tag: 'arabe', pageSize: 10 }),
    getProducts({ decant: true, pageSize: 10 }),
    getProducts({ isNew: true, sort: 'new', pageSize: 12 }),
    getInsurers(),
    getInstagram(12),
    getFacets(),
    // landings por etiqueta: solo se enlazan las que tienen productos
    ...TAG_LANDING_PATHS.map((t) => getProducts({ category: t.category, tag: t.tag, pageSize: 1 })),
  ]);
  const tagPaths = TAG_LANDING_PATHS.filter((_, i) => tagCounts[i].total > 0).map((t) => t.path);
  // historias de video: se arman con las fichas de los productos (si falla alguna, se omite)
  const videoProducts = Object.fromEntries(
    await Promise.all(VIDEO_HIGHLIGHT_SLUGS.map(async (slug) => [slug, await getProduct(slug).catch(() => null)] as const)),
  );
  const allHighlights = [...videoHighlights(videoProducts), ...highlights];

  return (
    <>
      <Hero
        highlights={allHighlights}
        video={{ src: '/media/hero-mobile.mp4', poster: '/media/hero-mobile-poster.webp' }}
        desktopVideo={{ src: '/media/hero-desktop.mp4', poster: '/media/hero-desktop-poster.webp' }}
      />
      <Benefits info={store?.info ?? null} />
      <PerfumeShowcase
        tabs={[
          { key: 'ella', label: 'Para ella', href: '/catalogo/perfumeria?gender=FEMENINO', products: ella.items },
          { key: 'el', label: 'Para él', href: '/catalogo/perfumeria?gender=MASCULINO', products: el.items },
          { key: 'arabes', label: 'Árabes', href: '/catalogo/perfumeria?tag=arabe', products: arabes.items },
          { key: 'decants', label: 'En decant', href: '/catalogo?decant=true', products: decants.items },
        ]}
      />
      <DecantsFeature />
      <CategoryGrid categories={categories} />
      {nuevos.items.length > 0 && (
        <section className="py-16 lg:py-24" aria-labelledby="nuevos-title">
          <div className="container-x">
            <SectionHeading id="nuevos-title" title="Nuevos ingresos" text="Lo último que llegó a la farmacia: skincare coreano, fragancias y más." />
            <ProductRail products={nuevos.items} moreHref="/catalogo?isNew=true" moreLabel="Ver todos los nuevos" className="mt-8" />
          </div>
        </section>
      )}
      <InsurersTeaser insurers={insurers} />
      <VisitSection />
      <InstagramGrid posts={posts} url={store?.info?.instagramUrl} />
      <LocalGuide
        info={store?.info ?? null}
        insurers={insurers.length}
        tagPaths={tagPaths}
        hasDecants={decants.total > 0}
        hasStanley={facets.brands.some((b) => b.slug === 'stanley')}
      />
    </>
  );
}
