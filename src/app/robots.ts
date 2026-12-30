import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: ['/', '/api/og', '/api/qr'],
      disallow: [
        '/admin',
        '/auth',
        '/checkout',
        '/confirmar-servicio',
        '/gracias',
        '/pendiente',
        '/error',
        '/api/mercadopago',
        '/api/checkout',
        '/api/service-confirm',
      ],
    },
    sitemap: 'https://topclassclub.com/sitemap.xml',
  }
}
