import type { MetadataRoute } from 'next'
import { resolveSiteOrigin } from '@/lib/api'
import { isDevOrigin } from '@/lib/seo'

export const dynamic = 'force-dynamic'

export default async function robots(): Promise<MetadataRoute.Robots> {
  const origin = await resolveSiteOrigin()

  if (isDevOrigin(origin)) {
    return {
      rules: {
        userAgent: '*',
        disallow: '/',
      },
    }
  }

  return {
    rules: {
      userAgent: '*',
      allow: ['/', '/api/og', '/api/qr'],
      disallow: [
        '/admin',
        '/auth',
        '/checkout',
        '/confirmar-servicio',
        '/activar-perfil',
        '/campana-optin',
        '/gracias',
        '/pendiente',
        '/error',
        '/mi-cuenta',
        '/ver',
        '/api/mercadopago',
        '/api/checkout',
        '/api/service-confirm',
        '/api/campaigns',
        '/api/auth',
        '/api/stream',
      ],
    },
    sitemap: `${origin}/sitemap.xml`,
  }
}
