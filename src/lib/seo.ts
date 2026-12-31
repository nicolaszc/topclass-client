import type { Metadata } from 'next'
import type { Provider } from '@/interfaces/provider'
import type { SiteConfig } from '@/lib/theme'

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
}

export function interpolateSeo(
  template: string,
  vars: Record<string, string>
): string {
  return template
    .replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_, key: string) => vars[key] ?? '')
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.;:–-])/g, '$1')
    .trim()
}

export function isDevOrigin(origin: string): boolean {
  try {
    const host = new URL(origin).hostname.toLowerCase()
    return host === 'localhost' || host === '127.0.0.1' || host.startsWith('dev.')
  } catch {
    return false
  }
}

function getBrandVars(siteConfig: SiteConfig): Record<string, string> {
  const brand = (siteConfig.branding.brandText || '').trim()
  const sub = (siteConfig.branding.subBrandText || '').trim()
  const full = `${brand} ${sub}`.trim() || siteConfig.site.brandName || 'TopClassClub'
  return {
    marca: brand || full,
    submarca: sub,
    sitio: full,
  }
}

function parseKeywords(raw: string): string[] | undefined {
  const list = raw
    .split(',')
    .map((k) => k.trim())
    .filter(Boolean)
  return list.length > 0 ? list : undefined
}

export function buildHomeMetadata(origin: string, siteConfig: SiteConfig): Metadata {
  const vars = getBrandVars(siteConfig)
  const title =
    interpolateSeo(siteConfig.seo.homeTitle, vars) || vars.sitio
  const description =
    interpolateSeo(siteConfig.seo.homeDescription, vars) ||
    `Explora perfiles verificados, fotos, videos exclusivos y servicios en ${vars.sitio}.`
  const isDev = isDevOrigin(origin)
  const ogImageUrl = '/api/og?type=home'

  return {
    metadataBase: new URL(origin),
    title,
    description,
    keywords: parseKeywords(siteConfig.seo.keywords),
    alternates: {
      canonical: '/',
    },
    robots: {
      index: !isDev,
      follow: !isDev,
    },
    icons: {
      icon: [
        {
          url: '/icon-light.svg',
          media: '(prefers-color-scheme: light)',
        },
        {
          url: '/icon-dark.svg',
          media: '(prefers-color-scheme: dark)',
        },
      ],
    },
    openGraph: {
      type: 'website',
      locale: 'es_CL',
      url: origin,
      siteName: vars.sitio,
      title,
      description,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImageUrl],
    },
  }
}

export function buildProfileMetadata(
  origin: string,
  siteConfig: SiteConfig,
  provider: Provider
): Metadata {
  const brandVars = getBrandVars(siteConfig)
  const plainDesc = stripHtml(provider.description || '').slice(0, 160)
  const priceText =
    typeof provider.priceFrom === 'number' && provider.priceFrom > 0
      ? `CLP$ ${provider.priceFrom.toLocaleString('es-CL')}`
      : ''

  const vars: Record<string, string> = {
    ...brandVars,
    nombre: provider.name || '',
    comuna: provider.location || '',
    precio: priceText,
    categorias: Array.isArray(provider.categories) ? provider.categories.join(', ') : '',
    descripcion: plainDesc,
  }

  const title =
    (provider.seoTitle && provider.seoTitle.trim()) ||
    interpolateSeo(siteConfig.seo.profileTitleTemplate, vars) ||
    `${provider.name} – ${brandVars.sitio}`

  const description = (
    (provider.seoDescription && provider.seoDescription.trim()) ||
    interpolateSeo(siteConfig.seo.profileDescriptionTemplate, vars) ||
    plainDesc ||
    `Conoce a ${provider.name} en ${provider.location}.`
  ).slice(0, 165)

  const isDev = isDevOrigin(origin)
  const canonicalPath = `/modelo/${encodeURIComponent(provider.slug)}`
  const ogImageUrl = `/api/og?type=profile&slug=${encodeURIComponent(provider.slug)}`

  return {
    metadataBase: new URL(origin),
    title,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    robots: {
      index: !isDev,
      follow: !isDev,
    },
    openGraph: {
      type: 'profile',
      locale: 'es_CL',
      url: canonicalPath,
      siteName: brandVars.sitio,
      title,
      description,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: provider.name,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImageUrl],
    },
  }
}

export function buildWebsiteJsonLd(origin: string, siteConfig: SiteConfig) {
  const vars = getBrandVars(siteConfig)
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        name: vars.sitio,
        url: origin,
      },
      {
        '@type': 'WebSite',
        name: vars.sitio,
        url: origin,
        inLanguage: 'es-CL',
      },
    ],
  }
}

export function buildProfileJsonLd(
  origin: string,
  siteConfig: SiteConfig,
  provider: Provider
) {
  const vars = getBrandVars(siteConfig)
  const profileUrl = `${origin}/modelo/${encodeURIComponent(provider.slug)}`
  const plainDesc = stripHtml(provider.description || '').slice(0, 200)

  const person: Record<string, unknown> = {
    '@type': 'Person',
    name: provider.name,
    url: profileUrl,
  }
  if (provider.image) {
    person.image = provider.image
  }
  if (provider.location) {
    person.homeLocation = {
      '@type': 'Place',
      name: provider.location,
    }
  }
  if (plainDesc) {
    person.description = plainDesc
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: profileUrl,
    name: `${provider.name} – ${vars.sitio}`,
    mainEntity: person,
  }
}
