import { SearchOverlay } from '@/components/site/search-overlay';
import { SiteFooter } from '@/components/site/site-footer';
import { SiteHeader, type NavLink } from '@/components/site/site-header';
import { TabBar } from '@/components/site/tab-bar';
import { getCategories, getStore } from '@/lib/api';
import { SITE_URL } from '@/lib/media';
import { CITY, PHARMACY_ID, SITE_DESCRIPTION, WEBSITE_ID, ldJson } from '@/lib/seo';

// El estado "abierto/cerrado" y el catálogo cambian: se renderiza por pedido con datos cacheados
export const dynamic = 'force-dynamic';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [store, categories] = await Promise.all([getStore(), getCategories()]);
  const top = categories.filter((c) => !c.parentId);
  const nav: NavLink[] = [
    ...top.slice(0, 5).map((c) => ({ href: `/catalogo/${c.slug}`, label: c.name })),
    { href: '/obras-sociales', label: 'Obras sociales' },
    { href: '/farmacia', label: 'La farmacia' },
  ];

  const info = store?.info;
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  // Datos del negocio para Google: mismos nombre, dirección, teléfono y horario que la ficha de Maps
  const jsonLd = info
    ? {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Pharmacy',
            '@id': PHARMACY_ID,
            name: info.name,
            description: SITE_DESCRIPTION,
            slogan: info.tagline,
            url: SITE_URL,
            telephone: `+54 ${info.phone}`,
            image: [`${SITE_URL}/media/farma/fachada.webp`, `${SITE_URL}/media/farma/interior.webp`, `${SITE_URL}/media/farma/perfumes.webp`],
            logo: `${SITE_URL}/icons/icon-512.png`,
            priceRange: '$$',
            currenciesAccepted: 'ARS',
            paymentAccepted: 'Efectivo, tarjeta de crédito',
            address: {
              '@type': 'PostalAddress',
              streetAddress: info.address,
              addressLocality: info.city,
              addressRegion: info.province,
              postalCode: '7165',
              addressCountry: 'AR',
            },
            ...(info.lat && info.lng ? { geo: { '@type': 'GeoCoordinates', latitude: info.lat, longitude: info.lng } } : {}),
            ...(info.mapsUrl ? { hasMap: info.mapsUrl } : {}),
            areaServed: { '@type': 'City', name: info.city || CITY },
            sameAs: [info.instagramUrl],
            contactPoint: {
              '@type': 'ContactPoint',
              contactType: 'customer service',
              telephone: `+${info.whatsapp}`,
              url: `https://wa.me/${info.whatsapp}`,
              availableLanguage: 'es',
            },
            // horario de la temporada vigente (el panel cambia entre verano y resto del año)
            openingHoursSpecification: (store?.hours.weeks[store.hours.season] ?? []).flatMap((d) =>
              d.ranges.map((r) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: days[d.weekday], opens: r.opens, closes: r.closes })),
            ),
          },
          {
            '@type': 'WebSite',
            '@id': WEBSITE_ID,
            url: SITE_URL,
            name: info.name,
            inLanguage: 'es-AR',
            publisher: { '@id': PHARMACY_ID },
          },
        ],
      }
    : null;

  return (
    <>
      <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:shadow-lift">
        Saltar al contenido
      </a>
      <SiteHeader nav={nav} />
      <main id="contenido">{children}</main>
      <SiteFooter store={store} categories={top} />
      <TabBar />
      <SearchOverlay categories={top} />
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(jsonLd) }} />}
    </>
  );
}
