import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ChevronDown, Navigation, Phone, Star } from 'lucide-react';
import { DayNight } from '@/components/site/day-night';
import { HoursTable } from '@/components/site/hours-table';
import { MapEmbed } from '@/components/site/map-embed';
import { ExternalButton } from '@/components/ui/button';
import { InstagramIcon, WhatsAppIcon } from '@/components/ui/icons';
import { ParallaxItem } from '@/components/ui/parallax';
import { getInsurers, getStore } from '@/lib/api';
import { groupWeek, prettyPhone, waLink } from '@/lib/format';
import { SITE_NAME, breadcrumbLd, googleReviewUrl, ldJson, pageMeta } from '@/lib/seo';
import type { WeekDay } from '@/lib/types';

export const metadata: Metadata = pageMeta({
  path: '/farmacia',
  title: { absolute: `${SITE_NAME}: horarios, dirección y teléfono en Villa Gesell` },
  description:
    'Farmacia Amancio Fernández está en Paseo 106 y Boulevard Silvio Gesell, Villa Gesell. Horarios de todo el año y de verano, cómo llegar, teléfono, WhatsApp, envíos a domicilio y obras sociales.',
  keywords: ['Farmacia Amancio Fernández horarios', 'Farmacia Amancio Fernández teléfono', 'Farmacia Amancio Fernández dirección', 'farmacia abierta Villa Gesell', 'farmacia Paseo 106 Villa Gesell'],
});

/** "lunes a viernes de 08:30 a 13:30 y 16:00 a 20:30; sábado de 08:30 a 13:30; domingo cerrado" */
const weekText = (week: WeekDay[] = []) =>
  groupWeek(week)
    .map((g) => `${g.label.toLowerCase()} ${g.text === 'Cerrado' ? 'cerrado' : `de ${g.text}`}`)
    .join('; ');

const lowerFirst = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);

const PHOTOS = [
  { src: '/media/nosotros/dia-lateral.webp', alt: 'Fachada de la farmacia en Paseo 106 y Boulevard', caption: 'Paseo 106 y Boulevard', wide: true },
  { src: '/media/farma/interior.webp', alt: 'Interior de la farmacia con mostradores de atención', caption: 'Mostrador' },
  { src: '/media/farma/perfumes.webp', alt: 'Góndolas de perfumería', caption: 'Perfumería' },
  { src: '/media/farma/herboristeria.webp', alt: 'Sección de herboristería', caption: 'Herboristería' },
  { src: '/media/farma/decant.webp', alt: 'Decants de perfumes', caption: 'Decants' },
  { src: '/media/nosotros/noche-amplia.webp', alt: 'La farmacia de noche con el cartel verde encendido', caption: 'De noche', wide: true },
];

export default async function FarmaciaPage() {
  const [store, insurers] = await Promise.all([getStore(), getInsurers()]);
  const info = store?.info;
  const reviewUrl = googleReviewUrl(info?.mapsUrl);

  // Preguntas que la gente le hace a Google sobre la farmacia, respondidas con los datos del panel
  const payments = (info?.benefits ?? []).filter((b) => b.icon === 'credit-card' || b.icon === 'banknote');
  const faqs: { q: string; a: string }[] = info
    ? [
        { q: '¿Dónde queda Farmacia Amancio Fernández?', a: `Estamos en ${info.address}, ${info.city}, con estacionamiento en la puerta.` },
        ...(store?.hours
          ? [
              {
                q: '¿Qué horarios tiene la farmacia?',
                a: `Durante el año abrimos ${weekText(store.hours.weeks.REGULAR)}. En temporada de verano, ${weekText(store.hours.weeks.SUMMER)}.`,
              },
            ]
          : []),
        {
          q: '¿Hacen envíos a domicilio en Villa Gesell?',
          a: `Sí. Pedís por WhatsApp al ${prettyPhone(info.phone)} o armás tu pedido en la web, lo preparamos y te lo llevamos a domicilio sin cargo en Villa Gesell. También podés retirarlo en el local.`,
        },
        ...(insurers.length
          ? [
              {
                q: '¿Con qué obras sociales y prepagas trabajan?',
                a: `Trabajamos con ${insurers.length} coberturas, entre ellas ${insurers.slice(0, 7).map((i) => i.name).join(', ')}. Traé tu receta y tu credencial; si no encontrás la tuya, escribinos.`,
              },
            ]
          : []),
        ...(payments.length
          ? [
              {
                q: '¿Qué medios de pago y beneficios tienen?',
                a: `Tenés ${payments.map((b) => `${lowerFirst(b.title)} (${lowerFirst(b.text).replace(/\.$/, '')})`).join(' y ')}.`,
              },
            ]
          : []),
        {
          q: '¿Venden perfumes árabes y decants?',
          a: 'Sí. En la perfumería tenemos perfumes árabes, de diseñador y nacionales, y muchos también en decant: perfume original fraccionado para que lo pruebes antes de comprar el frasco.',
        },
      ]
    : [];
  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };

  return (
    <div className="mb-tabbar">

      <DayNight />

      <section id="horarios" className="container-x scroll-mt-24 py-16 lg:py-24" aria-labelledby="horarios-title">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <div>
            <h2 id="horarios-title" className="display-2 text-ink">
              Horarios
            </h2>
            <p className="mt-3 max-w-[46ch] text-ink-soft">En temporada de verano extendemos el horario. Por WhatsApp te respondemos dentro de estos horarios.</p>
            <div className="mt-8">
              <HoursTable />
            </div>
          </div>
          <div className="flex flex-col gap-4">
            <MapEmbed lat={info?.lat} lng={info?.lng} label={info ? `${info.address}, ${info.city}` : 'Villa Gesell'} />
            {info && (
              <div className="grid gap-2.5 sm:grid-cols-3">
                <ExternalButton href={info.mapsUrl} icon={<Navigation className="size-4" />}>
                  Cómo llegar
                </ExternalButton>
                <ExternalButton href={waLink(info.whatsapp, '¡Hola! Quería hacer una consulta.')} variant="secondary" icon={<WhatsAppIcon className="size-4" />}>
                  WhatsApp
                </ExternalButton>
                <a href={`tel:+54${info.phone.replace(/\D/g, '')}`} className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-white px-5 font-semibold text-ink ring-1 ring-line hover:bg-mist">
                  <Phone className="size-4" />
                  <span className="tabular">{prettyPhone(info.phone)}</span>
                </a>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="overflow-hidden bg-mist py-16 lg:py-24" aria-labelledby="fotos-title">
        <div className="container-x">
          <h2 id="fotos-title" className="display-2 text-ink">
            Pasá a conocernos
          </h2>
          <p className="mt-3 max-w-[50ch] text-ink-soft">Un local amplio y luminoso, con estacionamiento en la puerta y todo a la vista.</p>
          <div className="mt-10 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
            {PHOTOS.map((ph, i) => (
              <ParallaxItem key={ph.src} offset={i % 2 ? 36 : -18} className={ph.wide ? 'col-span-2' : undefined}>
                <figure className="group relative overflow-hidden rounded-[1.5rem]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={ph.src}
                    alt={ph.alt}
                    loading="lazy"
                    decoding="async"
                    className={`w-full object-cover transition-transform duration-700 group-hover:scale-[1.03] ${ph.wide ? 'aspect-[4/3] lg:aspect-[8/5]' : 'aspect-[3/4] lg:aspect-[4/5]'}`}
                  />
                  <figcaption className="absolute bottom-3 left-3 rounded-full bg-white/85 px-3 py-1 text-xs font-semibold text-ink backdrop-blur-md">{ph.caption}</figcaption>
                </figure>
              </ParallaxItem>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x grid gap-10 py-16 lg:grid-cols-2 lg:py-24">
        <div className="rounded-[2rem] bg-night p-8 text-white lg:p-10">
          <h2 className="display-3">Obras sociales y prepagas</h2>
          <p className="mt-3 text-white/90">Trabajamos con {insurers.length} coberturas, entre ellas IOMA, PAMI, OSDE, Swiss Medical, Galeno y OSECAC.</p>
          <Link href="/obras-sociales" className="group mt-6 inline-flex items-center gap-2 font-semibold text-white underline decoration-white/40 underline-offset-4 hover:decoration-white">
            Ver todas y buscar la mía
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
        <div className="rounded-[2rem] bg-foam p-8 lg:p-10">
          <h2 className="display-3 text-ink">Pedidos por WhatsApp</h2>
          <p className="mt-3 text-ink-soft">Armá tu pedido en la web o escribinos directo. Lo preparamos y te lo llevamos a domicilio sin cargo.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            {info && (
              <ExternalButton href={waLink(info.whatsapp, '¡Hola! Quiero hacer un pedido.')} icon={<WhatsAppIcon className="size-4" />}>
                Escribinos
              </ExternalButton>
            )}
            {info && (
              <ExternalButton href={info.instagramUrl} variant="secondary" icon={<InstagramIcon className="size-4" />}>
                Instagram
              </ExternalButton>
            )}
          </div>
        </div>
      </section>

      {faqs.length > 0 && (
        <section className="bg-mist py-16 lg:py-24" aria-labelledby="faq-title">
          <div className="container-x grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
            <div>
              <h2 id="faq-title" className="display-2 text-ink">
                Preguntas frecuentes
              </h2>
              <p className="mt-3 max-w-[40ch] text-ink-soft">Lo que más nos consultan sobre la farmacia. Si te queda alguna duda, escribinos o pasá por el local.</p>
              {reviewUrl && (
                <div className="mt-8 rounded-[1.5rem] bg-white p-6 ring-1 ring-line">
                  <p className="font-semibold text-ink">¿Ya nos visitaste?</p>
                  <p className="mt-1 text-[0.95rem] text-ink-soft">Tu opinión ayuda a que más vecinos y turistas nos encuentren.</p>
                  <ExternalButton href={reviewUrl} variant="secondary" className="mt-4" icon={<Star className="size-4" />}>
                    Dejanos tu reseña en Google
                  </ExternalButton>
                </div>
              )}
            </div>
            <div className="space-y-3">
              {faqs.map((f) => (
                <details key={f.q} className="group rounded-[1.5rem] bg-white ring-1 ring-line open:shadow-sm">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-semibold text-ink [&::-webkit-details-marker]:hidden">
                    <h3 className="text-[1.02rem]">{f.q}</h3>
                    <ChevronDown className="size-5 shrink-0 text-teal-strong transition-transform group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <p className="px-5 pb-5 leading-relaxed text-ink-soft">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(faqLd) }} />
        </section>
      )}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: ldJson(breadcrumbLd([{ name: 'Inicio', path: '/' }, { name: 'La farmacia', path: '/farmacia' }])) }}
      />
    </div>
  );
}
