import type { Metadata, Viewport } from 'next'
import Script from 'next/script'

import './globals.css'
import { ThemeProvider } from '@/context/ThemeContext'
import { UIProvider } from '@/context/UIContext'
import { CartProvider } from '@/context/CartContext'
import { AuthProvider } from '@/context/AuthContext'
import { SiteConfigProvider } from '@/context/SiteConfigContext'
import { SearchProvider } from '@/context/SearchContext'
import LayoutShell from '@/components/layout/LayoutShell'
import { getHtmlFontClasses } from '@/styles/fonts/fonts'
import { buildThemeCss } from '@/lib/theme'
import {
  fetchProvidersSummaryWithMeta,
  fetchSiteConfig,
  isSlugHidden,
  resolveSiteOrigin,
} from '@/lib/api'
import { buildHomeMetadata, buildWebsiteJsonLd } from '@/lib/seo'
import { config } from '@fortawesome/fontawesome-svg-core'

import '@fortawesome/fontawesome-svg-core/styles.css'

config.autoAddCss = false

export async function generateMetadata(): Promise<Metadata> {
  const [origin, siteConfig] = await Promise.all([
    resolveSiteOrigin(),
    fetchSiteConfig(),
  ])
  return buildHomeMetadata(origin, siteConfig)
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  interactiveWidget: 'resizes-content',
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [origin, siteConfigRaw, providersRes] = await Promise.all([
    resolveSiteOrigin(),
    fetchSiteConfig(),
    fetchProvidersSummaryWithMeta(),
  ])
  const providersRaw = providersRes.data ?? []
  const siteConfig = providersRes.usedFailover
    ? {
        ...siteConfigRaw,
        failover: {
          ...siteConfigRaw.failover,
          active: true,
          commerceDisabled: true,
        },
      }
    : siteConfigRaw
  const hiddenSlugs = siteConfig.visibility.hiddenSlugs
  const visibleProviders = hiddenSlugs.length
    ? providersRaw.filter((p) => !isSlugHidden(p.slug, hiddenSlugs))
    : providersRaw

  const htmlFontClasses = getHtmlFontClasses(siteConfig.typography)
  const themeCss = buildThemeCss(siteConfig.theme, siteConfig.typography)
  const jsonLd = buildWebsiteJsonLd(origin, siteConfig)

  return (
    <html lang="es" className={htmlFontClasses}>
      <head>
        <style
          id="site-theme-vars"
          dangerouslySetInnerHTML={{ __html: themeCss }}
        />
        {siteConfig.customCss ? (
          <style
            id="site-custom-css"
            dangerouslySetInnerHTML={{ __html: siteConfig.customCss }}
          />
        ) : null}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="font-sans min-h-screen flex flex-col relative">
        <SiteConfigProvider config={siteConfig}>
          <SearchProvider initialProviders={visibleProviders}>
            <ThemeProvider>
              <UIProvider>
                <CartProvider>
                  <AuthProvider>
                    <LayoutShell>{children}</LayoutShell>
                  </AuthProvider>
                </CartProvider>
              </UIProvider>
            </ThemeProvider>
          </SearchProvider>
        </SiteConfigProvider>

        {siteConfig.integrations.gtagId ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(siteConfig.integrations.gtagId)}`}
              strategy="lazyOnload"
            />
            <Script id="site-gtag-init" strategy="lazyOnload">
              {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', ${JSON.stringify(siteConfig.integrations.gtagId)});`}
            </Script>
          </>
        ) : null}

        {siteConfig.integrations.metaPixelId ? (
          <Script id="site-meta-pixel" strategy="lazyOnload">
            {`!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', ${JSON.stringify(siteConfig.integrations.metaPixelId)});
fbq('track', 'PageView');`}
          </Script>
        ) : null}

        {siteConfig.customJs ? (
          <Script id="site-custom-js" strategy="lazyOnload">
            {siteConfig.customJs}
          </Script>
        ) : null}
      </body>
    </html>
  )
}
