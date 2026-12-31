import { NextRequest, NextResponse } from 'next/server'
import { ImageResponse } from 'next/og'
import QRCode from 'qrcode'
import {
  fetchProviderBySlug,
  fetchSiteConfig,
  isSlugHidden,
} from '@/lib/api'
import { formatPrice } from '@/lib/utils'

export const runtime = 'nodejs'

const WIDTH = 1200
const HEIGHT = 630

function resolveOrigin(req: NextRequest): string {
  const proto = req.headers.get('x-forwarded-proto') || 'https'
  const host =
    req.headers.get('x-forwarded-host') ||
    req.headers.get('host') ||
    'dev.topclassclub.com'
  const cleanHost = host.split(',')[0].trim()
  const cleanProto = proto.split(',')[0].trim()
  return `${cleanProto}://${cleanHost}`
}

async function loadPhotoDataUrl(
  photoUrl: string | null | undefined,
  origin: string
): Promise<string | null> {
  if (!photoUrl) return null

  const tryFetchAsDataUrl = async (url: string): Promise<string | null> => {
    try {
      const res = await fetch(url, {
        headers: { Accept: 'image/jpeg,image/png;q=0.9,*/*;q=0.1' },
        signal: AbortSignal.timeout(3500),
      })
      if (!res.ok) return null
      const ct = (res.headers.get('content-type') || '').split(';')[0].trim().toLowerCase()
      if (ct === 'image/jpeg' || ct === 'image/jpg' || ct === 'image/png') {
        const buf = Buffer.from(await res.arrayBuffer())
        const mime = ct === 'image/png' ? 'image/png' : 'image/jpeg'
        return `data:${mime};base64,${buf.toString('base64')}`
      }
      return null
    } catch {
      return null
    }
  }

  // 1. Direct JPEG/PNG check
  const direct = await tryFetchAsDataUrl(photoUrl)
  if (direct) return direct

  // 2. Fallback through Next.js image optimizer asking for JPEG (converts WebP/AVIF safely for Satori)
  const proxiedUrl = `${origin}/_next/image?url=${encodeURIComponent(photoUrl)}&w=640&q=80`
  const proxied = await tryFetchAsDataUrl(proxiedUrl)
  if (proxied) return proxied

  return null
}

export async function GET(req: NextRequest) {
  const origin = resolveOrigin(req)
  const sp = req.nextUrl.searchParams
  const type = (sp.get('type') || 'home').trim().toLowerCase()
  const slug = (sp.get('slug') || '').trim()
  const siteConfig = await fetchSiteConfig()

  const bg = siteConfig.theme.light.bg || '#9d0e49'
  const bgDeep = siteConfig.theme.light.bgDeep || '#61042b'
  const cta = siteConfig.theme.light.cta || '#eb0063'
  const accent = siteConfig.theme.light.accent || '#6ecdff'
  const brandLabel = `${siteConfig.branding.brandText} ${siteConfig.branding.subBrandText}`.trim()
  const hostDisplay = origin.replace(/^https?:\/\//, '')

  // Determine target path for the QR code
  let targetPath = '/'
  if (type === 'profile' && slug) {
    targetPath = `/modelo/${encodeURIComponent(slug)}`
  } else if (type === 'category' && slug) {
    targetPath = `/categorias/${encodeURIComponent(slug)}`
  } else if (type === 'search') {
    const qs = new URLSearchParams()
    for (const key of ['q', 'cat', 'loc', 'minPrice', 'maxPrice']) {
      const val = sp.get(key)
      if (val) qs.set(key, val)
    }
    const qStr = qs.toString()
    targetPath = qStr ? `/search?${qStr}` : '/search'
  }

  const targetUrl = `${origin}${targetPath}`

  let qrDataUrl = ''
  try {
    qrDataUrl = await QRCode.toDataURL(targetUrl, {
      width: 280,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#041926',
        light: '#ffffff',
      },
    })
  } catch (err) {
    console.error('OG QR generation failed:', err)
    return new NextResponse('OG QR failed', { status: 500 })
  }

  const cacheHeaders = {
    'Cache-Control': 'public, max-age=1800, s-maxage=3600, stale-while-revalidate=86400',
  }

  // PROFILE OG CARD (Option A: photo + brand + name/location/price + QR)
  if (type === 'profile' && slug && !isSlugHidden(slug, siteConfig.visibility.hiddenSlugs)) {
    const provider = await fetchProviderBySlug(slug)
    if (provider) {
      const photoDataUrl = await loadPhotoDataUrl(provider.image, origin)
      const hasSale = Boolean(
        provider.salePrice &&
          provider.priceFrom &&
          provider.salePrice < provider.priceFrom
      )
      const activePrice = hasSale ? provider.salePrice : provider.priceFrom
      const priceText = activePrice ? `CLP$ ${formatPrice(activePrice)}` : ''

      return new ImageResponse(
        (
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '54px 60px',
              background: `linear-gradient(135deg, ${bgDeep} 0%, ${bg} 55%, ${cta} 100%)`,
              color: '#ffffff',
              fontFamily: 'sans-serif',
            }}
          >
            {/* Left: Provider portrait */}
            <div
              style={{
                width: 390,
                height: 510,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 28,
                overflow: 'hidden',
                border: '4px solid rgba(255,255,255,0.28)',
                backgroundColor: bgDeep,
                flexShrink: 0,
              }}
            >
              {photoDataUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={photoDataUrl}
                  alt={provider.name}
                  width={390}
                  height={510}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <div
                  style={{
                    fontSize: 160,
                    fontWeight: 700,
                    color: accent,
                    display: 'flex',
                  }}
                >
                  {provider.name.charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            {/* Right: Info + QR */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                width: 630,
                height: 510,
                paddingLeft: 44,
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    alignSelf: 'flex-start',
                    padding: '8px 20px',
                    borderRadius: 999,
                    backgroundColor: 'rgba(255,255,255,0.16)',
                    fontSize: 20,
                    letterSpacing: 3,
                    textTransform: 'uppercase',
                    fontWeight: 600,
                  }}
                >
                  {brandLabel}
                </div>

                <div
                  style={{
                    marginTop: 28,
                    fontSize: 58,
                    fontWeight: 700,
                    lineHeight: 1.08,
                    display: 'flex',
                  }}
                >
                  {provider.name}
                </div>

                <div
                  style={{
                    marginTop: 16,
                    fontSize: 28,
                    color: 'rgba(255,255,255,0.88)',
                    display: 'flex',
                  }}
                >
                  {provider.location}
                </div>

                {priceText ? (
                  <div
                    style={{
                      marginTop: 20,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 14,
                    }}
                  >
                    <div
                      style={{
                        fontSize: 32,
                        fontWeight: 700,
                        color: hasSale ? '#ffffff' : accent,
                        display: 'flex',
                      }}
                    >
                      {priceText} / hr
                    </div>
                    {hasSale ? (
                      <div
                        style={{
                          padding: '6px 14px',
                          borderRadius: 999,
                          backgroundColor: accent,
                          color: '#041926',
                          fontSize: 18,
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          display: 'flex',
                        }}
                      >
                        Sale
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </div>

              {/* Bottom QR row */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 26,
                  padding: '20px 24px',
                  borderRadius: 24,
                  backgroundColor: 'rgba(0,0,0,0.22)',
                }}
              >
                <div
                  style={{
                    width: 156,
                    height: 156,
                    borderRadius: 14,
                    backgroundColor: '#ffffff',
                    padding: 8,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={qrDataUrl}
                    alt="QR"
                    width={140}
                    height={140}
                    style={{ width: 140, height: 140 }}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ fontSize: 26, fontWeight: 600, display: 'flex' }}>
                    Escanea para ver el perfil
                  </div>
                  <div
                    style={{
                      fontSize: 18,
                      color: 'rgba(255,255,255,0.78)',
                      display: 'flex',
                    }}
                  >
                    {hostDisplay}/modelo/{provider.slug}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ),
        {
          width: WIDTH,
          height: HEIGHT,
          headers: cacheHeaders,
        }
      )
    }
  }

  // HOME / CATEGORY / SEARCH OG CARD
  let headline = 'Escorts y venta de contenido Trans en Chile'
  let eyebrow = brandLabel
  let subtitle = 'Perfiles verificados, fotos, videos exclusivos y reservas directas.'

  if (type === 'category' && slug) {
    const found = siteConfig.categories.find(
      (c) => c.slug.toLowerCase() === slug.toLowerCase()
    )
    eyebrow = `${brandLabel} · Categoría`
    headline = found ? found.label : slug
    subtitle = `Explora perfiles en la categoría ${headline}.`
  } else if (type === 'search') {
    const q = (sp.get('q') || '').trim()
    const loc = (sp.get('loc') || '').trim()
    eyebrow = `${brandLabel} · Búsqueda`
    headline = q
      ? `Resultados para "${q}"`
      : loc
        ? `Modelos en ${loc}`
        : 'Resultados filtrados'
    subtitle = 'Búsqueda personalizada y filtros activos.'
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '64px 72px',
          background: `linear-gradient(135deg, ${bgDeep} 0%, ${bg} 55%, ${cta} 100%)`,
          color: '#ffffff',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            width: 680,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              alignSelf: 'flex-start',
              padding: '10px 24px',
              borderRadius: 999,
              backgroundColor: 'rgba(255,255,255,0.16)',
              fontSize: 22,
              letterSpacing: 3,
              textTransform: 'uppercase',
              fontWeight: 600,
            }}
          >
            {eyebrow}
          </div>

          <div
            style={{
              marginTop: 32,
              fontSize: 64,
              fontWeight: 700,
              lineHeight: 1.08,
              display: 'flex',
            }}
          >
            {headline}
          </div>

          <div
            style={{
              marginTop: 22,
              fontSize: 26,
              color: 'rgba(255,255,255,0.86)',
              lineHeight: 1.35,
              display: 'flex',
            }}
          >
            {subtitle}
          </div>

          <div
            style={{
              marginTop: 38,
              fontSize: 20,
              color: accent,
              fontWeight: 600,
              display: 'flex',
            }}
          >
            {hostDisplay}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 16,
            padding: 26,
            borderRadius: 28,
            backgroundColor: 'rgba(0,0,0,0.22)',
          }}
        >
          <div
            style={{
              width: 248,
              height: 248,
              borderRadius: 18,
              backgroundColor: '#ffffff',
              padding: 12,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={qrDataUrl}
              alt="QR"
              width={224}
              height={224}
              style={{ width: 224, height: 224 }}
            />
          </div>
          <div
            style={{
              fontSize: 20,
              fontWeight: 600,
              color: 'rgba(255,255,255,0.9)',
              display: 'flex',
            }}
          >
            Escanea para abrir
          </div>
        </div>
      </div>
    ),
    {
      width: WIDTH,
      height: HEIGHT,
      headers: cacheHeaders,
    }
  )
}
