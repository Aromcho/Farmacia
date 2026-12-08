import type { NextConfig } from 'next';

const API_URL = process.env.API_URL ?? 'http://localhost:4000';
// Dominio oficial (sin www). Google no debe ver el sitio duplicado en www.
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? '').replace(/\/$/, '');
const SITE_HOST = SITE_URL ? new URL(SITE_URL).host : '';

const nextConfig: NextConfig = {
  // Permite compilar en otra carpeta (NEXT_DIST_DIR=.next-new) sin pisar la que está sirviendo producción
  distDir: process.env.NEXT_DIST_DIR ?? '.next',
  reactStrictMode: true,
  poweredByHeader: false,
  // La API (NestJS) y las imágenes subidas se sirven bajo el mismo dominio
  async rewrites() {
    return [
      { source: '/api/:path*', destination: `${API_URL}/api/:path*` },
      { source: '/uploads/:path*', destination: `${API_URL}/uploads/:path*` },
    ];
  },
  // www → sin www, con redirección permanente y conservando la ruta
  async redirects() {
    if (!SITE_HOST || SITE_HOST.startsWith('www.') || SITE_HOST.startsWith('localhost')) return [];
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: `www.${SITE_HOST}` }],
        destination: `${SITE_URL}/:path*`,
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
  experimental: {
    optimizePackageImports: ['lucide-react', 'motion'],
  },
};

export default nextConfig;
