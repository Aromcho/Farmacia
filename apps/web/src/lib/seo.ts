/**
 * SEO del sitio público: metadatos por página, landings del catálogo y datos estructurados.
 * Todo lo que Google lee (títulos, canónicas, JSON-LD) sale de acá para que no se desalinee.
 */
import type { Metadata } from 'next';
import { SITE_URL } from './media';
import type { Facets, Gender } from './types';

export const SITE_NAME = 'Farmacia Amancio Fernández';
export const CITY = 'Villa Gesell';
export const SITE_DESCRIPTION =
  'Farmacia en Villa Gesell, en Paseo 106 y Boulevard: más de 60 años cuidándote. Perfumería con perfumes originales, árabes y decants, dermocosmética, suplementos, herboristería y obras sociales. Pedidos por WhatsApp con envío sin cargo.';

/** Búsquedas reales por las que queremos aparecer (Google no usa esta etiqueta, otros buscadores sí) */
export const SITE_KEYWORDS = [
  'farmacia Villa Gesell',
  'farmacia en Villa Gesell',
  'Farmacia Amancio Fernández',
  'farmacia 106 y Boulevard',
  'farmacia con envío a domicilio Villa Gesell',
  'farmacia PAMI Villa Gesell',
  'farmacia IOMA Villa Gesell',
  'obras sociales y prepagas',
  'perfumería Villa Gesell',
  'perfumes Villa Gesell',
  'perfumes árabes Villa Gesell',
  'perfumes importados originales',
  'decants de perfumes',
  'dermocosmética Villa Gesell',
  'skincare coreano',
  'maquillaje Villa Gesell',
  'suplementos deportivos Villa Gesell',
  'creatina y proteínas',
  'herboristería Villa Gesell',
  'Stanley Villa Gesell',
  'regalería Villa Gesell',
];

export const PHARMACY_ID = `${SITE_URL}/#farmacia`;
export const WEBSITE_ID = `${SITE_URL}/#web`;

/** JSON-LD listo para incrustar en un <script> (escapa "<" para que no pueda cerrar la etiqueta) */
export const ldJson = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');

/**
 * Metadatos de una página pública: título, descripción, canónica y Open Graph con su URL.
 * `index: false` deja la página fuera de Google pero permite seguir sus links.
 */
export function pageMeta({
  path,
  title,
  description,
  ogTitle,
  image,
  keywords,
  index = true,
}: {
  /** Ruta canónica. null: la página no se indexa y no declara canónica */
  path: string | null;
  title: NonNullable<Metadata['title']>;
  description?: string;
  ogTitle?: string;
  image?: string;
  /** Búsquedas propias de la página; se suman a las generales del sitio */
  keywords?: string[];
  index?: boolean;
}): Metadata {
  return {
    title,
    description,
    ...(keywords?.length ? { keywords: [...new Set([...keywords, ...SITE_KEYWORDS.slice(0, 4)])] } : {}),
    ...(path ? { alternates: { canonical: path } } : {}),
    openGraph: {
      type: 'website',
      locale: 'es_AR',
      siteName: SITE_NAME,
      ...(path ? { url: path } : {}),
      ...(ogTitle ? { title: ogTitle } : {}),
      ...(description ? { description } : {}),
      // al definir openGraph en la página se pierde la imagen por defecto del sitio: se vuelve a declarar
      images: [image ? { url: image } : { url: '/opengraph-image.png', width: 1200, height: 630, type: 'image/png' }],
    },
    ...(index ? {} : { robots: { index: false, follow: true } }),
  };
}

/** "Stanley" + "Stanley: vasos…" → "Stanley: vasos…" (sin repetir la marca) */
export function productTitle(p: { name: string; brand?: { name: string } | null }): string {
  const brand = p.brand?.name?.trim();
  if (!brand) return p.name;
  return p.name.toLowerCase().startsWith(brand.toLowerCase()) ? p.name : `${brand} ${p.name}`;
}

/** Link directo para dejar una reseña en la ficha de Google (sale del place_id del link de Maps) */
export function googleReviewUrl(mapsUrl?: string | null): string | null {
  const id = mapsUrl?.match(/[?&]query_place_id=([\w-]+)/)?.[1];
  return id ? `https://search.google.com/local/writereview?placeid=${id}` : null;
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: it.path === '/' ? SITE_URL : `${SITE_URL}${it.path}`,
    })),
  };
}

/* ------------------------------------------------------------------ */
/* Catálogo: qué combinaciones de filtros son páginas con valor propio */
/* ------------------------------------------------------------------ */

const LOCAL = `${SITE_NAME}, Paseo 106 y Boulevard, ${CITY}`;
const ORDER = 'Pedí por WhatsApp con envío sin cargo.';

interface Landing {
  title: string;
  heading: string;
  description: string;
}

/** Títulos de categoría pensados para la búsqueda local */
const CATEGORY_TITLES: Record<string, string> = {
  perfumeria: `Perfumería en ${CITY}`,
  maquillaje: `Maquillaje en ${CITY}`,
  'cuidado-de-la-piel': `Dermocosmética y cuidado de la piel en ${CITY}`,
  cabello: `Cuidado del cabello en ${CITY}`,
  suplementos: `Suplementos deportivos en ${CITY}`,
  herboristeria: `Herboristería en ${CITY}`,
  salud: `Salud y bienestar en ${CITY}`,
  electro: `Secadores de pelo y electro en ${CITY}`,
  regaleria: `Regalería y accesorios en ${CITY}`,
};

/** Etiquetas que, dentro de su categoría, son una búsqueda en sí misma. Clave: "categoria:etiqueta" */
const TAG_LANDINGS: Record<string, Landing> = {
  'perfumeria:arabe': {
    title: `Perfumes árabes en ${CITY}`,
    heading: 'Perfumes árabes',
    description: `Perfumes árabes originales en ${CITY}, como Lattafa, y muchos también en decant. Vení a probarlos a ${SITE_NAME}, en Paseo 106 y Boulevard, o pedilos por WhatsApp.`,
  },
  'perfumeria:disenador': {
    title: `Perfumes importados de diseñador en ${CITY}`,
    heading: 'Perfumes de diseñador',
    description: `Perfumes importados originales en ${CITY}: Rabanne, Versace, Dior, Chanel, Carolina Herrera y más. 3 cuotas sin interés o descuento en efectivo en ${SITE_NAME}.`,
  },
  'perfumeria:nacional': {
    title: `Perfumes nacionales en ${CITY}`,
    heading: 'Perfumes nacionales',
    description: `Perfumes nacionales para ella, para él y para regalar en ${LOCAL}. ${ORDER}`,
  },
  'perfumeria:body-mist': {
    title: `Body mist y body splash en ${CITY}`,
    heading: 'Body mist',
    description: `Body mist y body splash originales en ${CITY}: Victoria's Secret, Calvin Klein y más, en ${SITE_NAME}. ${ORDER}`,
  },
  'cuidado-de-la-piel:coreano': {
    title: `Skincare coreano en ${CITY}`,
    heading: 'Skincare coreano',
    description: `Skincare coreano en ${CITY}: Medicube y más para armar tu rutina de cuidado de la piel. En ${LOCAL}. ${ORDER}`,
  },
  'suplementos:creatina': {
    title: `Creatina en ${CITY}`,
    heading: 'Creatina',
    description: `Creatina y suplementos deportivos en ${CITY}, con asesoramiento en ${LOCAL}. ${ORDER}`,
  },
  'suplementos:proteina': {
    title: `Proteínas en ${CITY}`,
    heading: 'Proteínas',
    description: `Proteínas y suplementos deportivos en ${CITY}, con asesoramiento en ${LOCAL}. ${ORDER}`,
  },
  'suplementos:colageno': {
    title: `Colágeno en ${CITY}`,
    heading: 'Colágeno',
    description: `Colágeno y suplementos en ${CITY}, con asesoramiento en ${LOCAL}. ${ORDER}`,
  },
};

const GENDER_LANDINGS: Record<Gender, Landing> = {
  FEMENINO: {
    title: `Perfumes de mujer en ${CITY}`,
    heading: 'Perfumes para ella',
    description: `Perfumes de mujer originales en ${CITY}: importados, árabes y nacionales, muchos también en decant. En ${LOCAL}.`,
  },
  MASCULINO: {
    title: `Perfumes de hombre en ${CITY}`,
    heading: 'Perfumes para él',
    description: `Perfumes de hombre originales en ${CITY}: importados, árabes y nacionales, muchos también en decant. En ${LOCAL}.`,
  },
  UNISEX: {
    title: `Perfumes unisex en ${CITY}`,
    heading: 'Perfumes unisex',
    description: `Perfumes unisex originales en ${CITY}, también en decant. En ${LOCAL}.`,
  },
};

const DECANT: Landing = {
  title: `Decants de perfumes originales en ${CITY}`,
  heading: 'Perfumes en decant',
  description: `Decants de perfumes originales en ${CITY}: llevate tu fragancia fraccionada y probala antes de comprar el frasco. En ${LOCAL}.`,
};
const PROMO: Landing = {
  title: `Promociones y ofertas en ${CITY}`,
  heading: 'Promociones',
  description: `Promociones vigentes en ${SITE_NAME}, ${CITY}: perfumería, dermocosmética, suplementos y regalería. ${ORDER}`,
};
const NEW: Landing = {
  title: `Nuevos ingresos en ${CITY}`,
  heading: 'Nuevos ingresos',
  description: `Lo último que llegó a ${SITE_NAME}, en ${CITY}: fragancias, skincare coreano, suplementos y regalería. ${ORDER}`,
};

const brandLanding = (name: string): Landing => ({
  title: `${name} en ${CITY}`,
  heading: name,
  description: `Productos ${name} en ${LOCAL}. Consultá precio y disponibilidad por WhatsApp; te lo llevamos a domicilio sin cargo.`,
});

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;

export interface CatalogSeo {
  /** URL canónica de lo que se está viendo; null si no se indexa */
  path: string | null;
  /** false: combinación de filtros o búsqueda, no se indexa */
  index: boolean;
  title: string;
  heading: string;
  description: string;
  /** true cuando el filtro activo es una landing (cambia el H1 y la bajada) */
  landing: boolean;
}

/** Búsquedas de una página del catálogo: lo que se ve + la ciudad */
export const catalogKeywords = (seo: CatalogSeo) =>
  seo.index ? [seo.title, seo.heading, `${seo.heading} ${CITY}`, `comprar ${seo.heading.toLowerCase()} en ${CITY}`] : undefined;

type CategoryLike = { slug: string; name: string; description: string | null; tagline: string | null };

/**
 * Decide cómo se presenta a Google una URL del catálogo.
 * - Sin filtros: la página base (catálogo o categoría).
 * - Un solo filtro con búsqueda propia (marca, decants, árabes, para ella…): landing indexable con su título.
 * - Búsquedas, orden o filtros combinados: no se indexan y apuntan a la página base.
 */
export function catalogSeo(sp: SP, { category, facets }: { category?: CategoryLike | null; facets?: Facets } = {}): CatalogSeo {
  const basePath = category ? `/catalogo/${category.slug}` : '/catalogo';
  const base: CatalogSeo = category
    ? {
        path: basePath,
        index: true,
        title: CATEGORY_TITLES[category.slug] ?? `${category.name} en ${CITY}`,
        heading: category.name,
        description: `${category.description ?? category.tagline ?? category.name} En ${LOCAL}. ${ORDER}`,
        landing: false,
      }
    : {
        path: basePath,
        index: true,
        title: `Catálogo de productos en ${CITY}`,
        heading: 'Catálogo',
        description: `Perfumes originales y decants, maquillaje, cuidado de la piel, suplementos, herboristería y regalería en ${SITE_NAME}. ${ORDER.replace('.', ` en ${CITY}.`)}`,
        landing: false,
      };

  const q = one(sp.q)?.slice(0, 80);
  const f = {
    brand: one(sp.brand),
    tag: one(sp.tag),
    gender: one(sp.gender),
    decant: one(sp.decant) === 'true',
    promo: one(sp.promo) === 'true',
    isNew: one(sp.isNew) === 'true',
  };
  const active = [f.brand, f.tag, f.gender, f.decant, f.promo, f.isNew].filter(Boolean).length;

  // solo cambia el orden o la página: es la misma página, la canónica apunta a la URL limpia
  if (active === 0 && !q) return base;

  const hidden = (heading = base.heading): CatalogSeo => ({ ...base, path: null, index: false, heading, title: heading === base.heading ? base.title : heading });
  if (q) return hidden(`Resultados para “${q}”`);

  // un solo filtro con búsqueda propia: landing con su título, H1 y canónica
  let landing: Landing | null = null;
  let query = '';
  if (active === 1) {
    if (!category) {
      if (f.decant) [landing, query] = [DECANT, 'decant=true'];
      else if (f.promo) [landing, query] = [PROMO, 'promo=true'];
      else if (f.isNew) [landing, query] = [NEW, 'isNew=true'];
      else if (f.brand) {
        const brand = facets?.brands.find((b) => b.slug === f.brand);
        if (brand) [landing, query] = [brandLanding(brand.name), `brand=${brand.slug}`];
      }
    } else if (f.tag && TAG_LANDINGS[`${category.slug}:${f.tag}`]) {
      [landing, query] = [TAG_LANDINGS[`${category.slug}:${f.tag}`], `tag=${f.tag}`];
    } else if (f.gender && category.slug === 'perfumeria' && f.gender in GENDER_LANDINGS) {
      [landing, query] = [GENDER_LANDINGS[f.gender as Gender], `gender=${f.gender}`];
    }
  }
  if (!landing) {
    // sin landing: se mantiene el título visible que ya tenía el catálogo
    const heading = category ? base.heading : f.decant ? DECANT.heading : f.isNew ? NEW.heading : f.promo ? PROMO.heading : base.heading;
    return hidden(heading);
  }
  return { path: `${basePath}?${query}`, index: true, title: landing.title, heading: landing.heading, description: landing.description, landing: true };
}

/** Landings del catálogo que van al sitemap y a los links internos (las que dependen de datos se validan aparte) */
export const TAG_LANDING_PATHS = Object.keys(TAG_LANDINGS).map((key) => {
  const [category, tag] = key.split(':');
  return { category, tag, path: `/catalogo/${category}?tag=${tag}`, label: TAG_LANDINGS[key].heading };
});

export const GENDER_LANDING_PATHS = (Object.keys(GENDER_LANDINGS) as Gender[]).map((gender) => ({
  gender,
  path: `/catalogo/perfumeria?gender=${gender}`,
  label: GENDER_LANDINGS[gender].heading,
}));
