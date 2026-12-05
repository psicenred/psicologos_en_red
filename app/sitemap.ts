import type { MetadataRoute } from 'next';
import { FORMACION_AREA_SLUGS } from '@/lib/formacion/areas';

const BASE = 'https://www.psicologosenred.com';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const paths = [
    '',
    '/catalogo',
    '/formacion-continua',
    ...FORMACION_AREA_SLUGS.map((slug) => `/formacion-continua/${slug}`),
    '/nosotros',
    '/contacto',
    '/trabaja-con-nosotros',
    '/registro',
    '/login',
    '/blog',
    '/para-ia',
    '/terminos-condiciones',
    '/aviso-privacidad',
  ];

  return paths.map((path) => ({
    url: `${BASE}${path}`,
    lastModified: now,
    changeFrequency: path === '/para-ia' || path === '' ? 'weekly' : 'monthly',
    priority:
      path === ''
        ? 1
        : path === '/para-ia' ||
            path === '/catalogo' ||
            path === '/formacion-continua'
          ? 0.9
          : 0.7,
  }));
}
