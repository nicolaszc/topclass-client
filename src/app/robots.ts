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
        '/mi-cuenta',
        '/ver',
        '/api/mercadopago',
        '/api/checkout',
        '/api/service-confirm',
        '/api/auth',
        '/api/stream',
      ],
    },
    sitemap: 'https://topclassclub.com/sitemap.xml',
  }
}
