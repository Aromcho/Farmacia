import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProductRail } from '@/components/catalog/product-rail';
import { ProductDetail } from '@/components/product/product-detail';
import { SectionHeading } from '@/components/ui/section-heading';
import { getProduct } from '@/lib/api';
import { absoluteMediaUrl, SITE_URL } from '@/lib/media';
import { CITY, PHARMACY_ID, SITE_NAME, breadcrumbLd, ldJson, pageMeta, productTitle } from '@/lib/seo';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProduct(slug);
  if (!p) return { title: 'Producto no encontrado', robots: { index: false } };
  const title = productTitle(p);
  const img = p.images[0]?.media;
  const about = (p.shortDescription ?? p.description ?? '').trim();
  return pageMeta({
    path: `/producto/${p.slug}`,
    // la búsqueda local es "<producto> villa gesell": la ciudad va en el título
    title: `${title} en ${CITY}`,
    ogTitle: title,
    description: `${about}${about && !/[.!?]$/.test(about) ? '.' : ''} Conseguilo en ${SITE_NAME}, ${CITY}: retiro en el local o envío a domicilio sin cargo.`.trim(),
    image: img ? absoluteMediaUrl(img.variants?.lg ?? img.path) : undefined,
    keywords: [title, `${title} ${CITY}`, `${title} precio`, ...(p.brand ? [`${p.brand.name} ${CITY}`] : []), `${p.category.name} ${CITY}`],
  });
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const p = await getProduct(slug);
  if (!p) notFound();

  const price = p.cashPrice ?? p.price;
  const name = productTitle(p);
  const url = `${SITE_URL}/producto/${p.slug}`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name,
    description: p.description ?? p.shortDescription ?? undefined,
    image: p.images.map((i) => absoluteMediaUrl(i.media.variants?.lg ?? i.media.path)),
    brand: p.brand ? { '@type': 'Brand', name: p.brand.name } : undefined,
    category: p.category.name,
    url,
    ...(p.showPrice && price
      ? {
          offers: {
            '@type': 'Offer',
            url,
            priceCurrency: 'ARS',
            price,
            itemCondition: 'https://schema.org/NewCondition',
            availability: p.available ? 'https://schema.org/InStock' : 'https://schema.org/LimitedAvailability',
            seller: { '@id': PHARMACY_ID },
          },
        }
      : {}),
  };
  const crumbs = breadcrumbLd([
    { name: 'Inicio', path: '/' },
    { name: p.category.name, path: `/catalogo/${p.category.slug}` },
    { name, path: `/producto/${p.slug}` },
  ]);

  return (
    <div className="pb-24 pt-[calc(var(--header-h)+env(safe-area-inset-top))] lg:pb-0">
      <div className="lg:container-x lg:pt-10">
        <ProductDetail product={p} />
      </div>
      {p.related.length > 0 && (
        <section className="mt-20 border-t border-line py-16 lg:py-20" aria-labelledby="rel-title">
          <div className="container-x">
            <SectionHeading id="rel-title" title="También te puede gustar" />
            <ProductRail products={p.related} className="mt-8" />
          </div>
        </section>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(crumbs) }} />
    </div>
  );
}
