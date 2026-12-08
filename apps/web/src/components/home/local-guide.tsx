import Link from 'next/link';
import { GENDER_LANDING_PATHS, TAG_LANDING_PATHS } from '@/lib/seo';
import type { StoreInfo } from '@/lib/types';

type Chip = { href: string; label: string };

/**
 * Cierre de la portada: quiénes somos y dónde, en texto, con accesos a lo que más se busca.
 * Le dice a quien llega (y a Google) que es la farmacia de 106 y Boulevard y todo lo que hay adentro.
 */
export function LocalGuide({ info, insurers, tagPaths, hasDecants, hasStanley }: { info: StoreInfo | null; insurers: number; tagPaths: string[]; hasDecants: boolean; hasStanley: boolean }) {
  const address = info ? `${info.address}, ${info.city}` : 'Paseo 106 y Boulevard Silvio Gesell, Villa Gesell';
  const chips: Chip[] = [
    ...TAG_LANDING_PATHS.filter((t) => t.category === 'perfumeria' && tagPaths.includes(t.path)).map((t) => ({ href: t.path, label: t.label })),
    ...GENDER_LANDING_PATHS.filter((g) => g.gender !== 'UNISEX').map((g) => ({ href: g.path, label: g.label })),
    ...(hasDecants ? [{ href: '/catalogo?decant=true', label: 'Decants' }] : []),
    { href: '/catalogo/cuidado-de-la-piel', label: 'Dermocosmética' },
    ...TAG_LANDING_PATHS.filter((t) => t.category !== 'perfumeria' && tagPaths.includes(t.path)).map((t) => ({ href: t.path, label: t.label })),
    { href: '/catalogo/suplementos', label: 'Suplementos deportivos' },
    { href: '/catalogo/herboristeria', label: 'Herboristería' },
    ...(hasStanley ? [{ href: '/catalogo?brand=stanley', label: 'Stanley' }] : []),
    { href: '/obras-sociales', label: 'Obras sociales y prepagas' },
    { href: '/farmacia#horarios', label: 'Horarios y cómo llegar' },
  ];

  return (
    <section className="bg-mist py-16 lg:py-24" aria-labelledby="guia-title">
      <div className="container-x grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
        <div>
          <h2 id="guia-title" className="display-2 text-balance text-ink">
            Tu farmacia en Villa Gesell, desde hace más de 60 años
          </h2>
          <p className="mt-4 max-w-[58ch] text-[1.02rem] leading-relaxed text-ink-soft">
            Farmacia Amancio Fernández está en {address}. Además de medicamentos y atención con {insurers > 0 ? `${insurers} ` : ''}obras sociales y prepagas, en el local vas a encontrar
            perfumería, dermocosmética, maquillaje, suplementos deportivos, herboristería y regalería.
          </p>
          <p className="mt-3 max-w-[58ch] text-[1.02rem] leading-relaxed text-ink-soft">
            Vení a conocernos y dejate asesorar, o pedí por WhatsApp: te lo llevamos a domicilio sin cargo en Villa Gesell.
          </p>
        </div>
        <nav aria-label="Lo más buscado" className="self-center">
          <p className="text-sm font-semibold text-ink">Lo más buscado</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {chips.map((c) => (
              <li key={c.href}>
                <Link href={c.href} className="inline-flex rounded-full bg-white px-4 py-2.5 text-[0.92rem] font-semibold text-ink ring-1 ring-line transition-colors hover:bg-foam hover:text-teal-strong">
                  {c.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}
