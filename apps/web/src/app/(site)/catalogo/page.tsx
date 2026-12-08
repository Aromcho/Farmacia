import type { Metadata } from 'next';
import { CatalogView, CategoryChips } from '@/components/catalog/catalog-view';
import { getCategories, getFacets, getProducts, productQueryString } from '@/lib/api';
import { queryFromSearchParams } from '@/lib/catalog-query';
import { breadcrumbLd, catalogKeywords, catalogSeo, ldJson, pageMeta } from '@/lib/seo';

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

// Cada filtro con búsqueda propia (marca, decants, promociones) tiene su título y su canónica
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const [sp, facets] = await Promise.all([searchParams, getFacets()]);
  const seo = catalogSeo(sp, { facets });
  return pageMeta({ path: seo.path, title: seo.title, description: seo.description, keywords: catalogKeywords(seo), index: seo.index });
}

export default async function CatalogPage({ searchParams }: Props) {
  const sp = await searchParams;
  const query = queryFromSearchParams(sp);
  const [products, facets, categories] = await Promise.all([getProducts(query), getFacets(), getCategories()]);
  const seo = catalogSeo(sp, { facets });
  const crumbs = [
    { name: 'Inicio', path: '/' },
    { name: 'Catálogo', path: '/catalogo' },
    ...(seo.landing && seo.path ? [{ name: seo.heading, path: seo.path }] : []),
  ];

  return (
    <div className="pt-[calc(var(--header-h)+env(safe-area-inset-top))] mb-tabbar">
      <div className="container-x pb-20 pt-8 lg:pt-12">
        <header className="mb-6 lg:mb-10">
          <h1 className="display-2 text-ink">{seo.heading}</h1>
          <p className="tabular mt-2 text-ink-soft">
            {products.total} {products.total === 1 ? 'producto' : 'productos'}
            {!query.q && ' · precios de lista y en efectivo'}
          </p>
        </header>
        <CategoryChips categories={categories.filter((c) => !c.parentId && c.productCount > 0)} />
        <div className="mt-6">
          <CatalogView initial={products} facets={facets} apiQuery={productQueryString({ ...query, page: undefined })} />
        </div>
      </div>
      {seo.index && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(breadcrumbLd(crumbs)) }} />}
    </div>
  );
}
