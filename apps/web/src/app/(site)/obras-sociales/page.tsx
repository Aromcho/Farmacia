import type { Metadata } from 'next';
import { InsurersSearch } from '@/components/site/insurers-search';
import { getInsurers } from '@/lib/api';
import { pageMeta } from '@/lib/seo';

export const metadata: Metadata = pageMeta({
  path: '/obras-sociales',
  title: 'Obras sociales y prepagas: PAMI, IOMA, OSDE y más',
  description:
    'Farmacia en Villa Gesell con PAMI, IOMA, OSDE, Swiss Medical, Galeno, OSECAC y más obras sociales y prepagas. Traé tu receta y tu credencial a Farmacia Amancio Fernández, Paseo 106 y Boulevard.',
  keywords: ['farmacia PAMI Villa Gesell', 'farmacia IOMA Villa Gesell', 'farmacia OSDE Villa Gesell', 'farmacia obras sociales Villa Gesell', 'farmacia prepagas Villa Gesell'],
});

export default async function InsurersPage() {
  const insurers = await getInsurers();
  return (
    <div className="mb-tabbar pt-[calc(var(--header-h)+env(safe-area-inset-top))]">
      <div className="container-x pb-20 pt-10 lg:pt-16">
        <h1 className="display-2 max-w-2xl text-balance text-ink">Obras sociales y prepagas</h1>
        <p className="mt-3 max-w-[56ch] text-[1.05rem] text-ink-soft">
          Trabajamos con {insurers.length} coberturas. Traé tu receta y tu credencial; si no encontrás la tuya, escribinos por WhatsApp.
        </p>
        <div className="mt-10 max-w-5xl">
          <InsurersSearch insurers={insurers} />
        </div>
      </div>
    </div>
  );
}
