import type { Metadata, Viewport } from 'next';
import { Providers } from '@/components/site/providers';
import { getStore } from '@/lib/api';
import { SITE_URL } from '@/lib/media';
import { SITE_DESCRIPTION, SITE_KEYWORDS, SITE_NAME } from '@/lib/seo';
import { figtree, youngSerif } from './fonts';
import './globals.css';

// Código de verificación de Google Search Console (opcional): GOOGLE_SITE_VERIFICATION en el .env de la web
const GOOGLE_VERIFICATION = process.env.GOOGLE_SITE_VERIFICATION;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} · Farmacia y perfumería en Villa Gesell`,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: SITE_KEYWORDS,
  openGraph: {
    type: 'website',
    locale: 'es_AR',
    siteName: SITE_NAME,
  },
  formatDetection: { telephone: false },
  ...(GOOGLE_VERIFICATION ? { verification: { google: GOOGLE_VERIFICATION } } : {}),
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [{ color: '#007f8b' }],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const store = await getStore();
  return (
    <html lang="es-AR" className={`${figtree.variable} ${youngSerif.variable}`} suppressHydrationWarning>
      <body>
        <Providers store={store}>{children}</Providers>
      </body>
    </html>
  );
}
